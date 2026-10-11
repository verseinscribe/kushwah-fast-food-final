import { supabase } from './supabase';
import { CartItem, OrderStatus } from '../types';
import { getBrowserId, saveLastOrderId } from './browserService';
import { clearCart } from './storage';

interface CreateOrderInput {
  customerName: string;
  customerPhone: string;
  pickupTime: string;
  specialInstructions?: string;
  cartItems: CartItem[];
}

export interface TrackedOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  pickupTime: string;
  specialInstructions: string | null;
  subtotal: number;
  total: number;
  paymentMethod: string;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
  items: CartItem[];
}

/* =========================================================
   UUID GENERATOR
========================================================= */

function generateOrderId(): string {
  if (
    typeof crypto !== 'undefined' &&
    typeof crypto.randomUUID === 'function'
  ) {
    return crypto.randomUUID();
  }

  if (
    typeof crypto !== 'undefined' &&
    typeof crypto.getRandomValues === 'function'
  ) {
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);

    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;

    const hex = Array.from(bytes)
      .map((byte) => byte.toString(16).padStart(2, '0'))
      .join('');

    return [
      hex.substring(0, 8),
      hex.substring(8, 12),
      hex.substring(12, 16),
      hex.substring(16, 20),
      hex.substring(20, 32),
    ].join('-');
  }

  const randomHex = (length: number) => {
    const chars = '0123456789abcdef';
    let result = '';

    for (let i = 0; i < length; i++) {
      result += chars[Math.floor(Math.random() * chars.length)];
    }

    return result;
  };

  return [
    randomHex(8),
    randomHex(4),
    `4${randomHex(3)}`,
    `${['8', '9', 'a', 'b'][Math.floor(Math.random() * 4)]}${randomHex(3)}`,
    randomHex(12),
  ].join('-');
}

/* =========================================================
   PICKUP TIME
========================================================= */

function convertPickupTimeToISO(value: string): string {
  const pickupTime = value.trim();
  const lower = pickupTime.toLowerCase();

  if (lower.includes('as soon as possible')) {
    return new Date(
      Date.now() + 15 * 60 * 1000
    ).toISOString();
  }

  if (lower === 'in 30 mins') {
    return new Date(
      Date.now() + 30 * 60 * 1000
    ).toISOString();
  }

  if (lower === 'in 45 mins') {
    return new Date(
      Date.now() + 45 * 60 * 1000
    ).toISOString();
  }

  if (lower === 'in 1 hour') {
    return new Date(
      Date.now() + 60 * 60 * 1000
    ).toISOString();
  }

  const parsedDate = new Date(pickupTime);

  if (!Number.isNaN(parsedDate.getTime())) {
    return parsedDate.toISOString();
  }

  const match = pickupTime.match(
    /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i
  );

  if (match) {
    let hours = Number(match[1]);
    const minutes = Number(match[2]);
    const meridiem = match[3].toUpperCase();

    if (meridiem === 'PM' && hours !== 12) {
      hours += 12;
    }

    if (meridiem === 'AM' && hours === 12) {
      hours = 0;
    }

    const date = new Date();

    date.setHours(hours);
    date.setMinutes(minutes);
    date.setSeconds(0);
    date.setMilliseconds(0);

    if (date.getTime() <= Date.now()) {
      date.setDate(date.getDate() + 1);
    }

    return date.toISOString();
  }

  return new Date(
    Date.now() + 15 * 60 * 1000
  ).toISOString();
}

/* =========================================================
   STATUS MAPPING
========================================================= */

function normalizeOrderStatus(status: string): OrderStatus {
  switch (status) {
    case 'received':
      return 'Order Received';

    case 'accepted':
      return 'Accepted';

    case 'preparing':
      return 'Preparing';

    case 'ready':
    case 'ready_for_pickup':
      return 'Ready for Pickup';

    case 'completed':
      return 'Completed';

    case 'cancelled':
      return 'Cancelled';

    default:
      return 'Order Received';
  }
}

function toDbStatus(status: OrderStatus): string {
  switch (status) {
    case 'Order Received':
      return 'received';

    case 'Accepted':
      return 'accepted';

    case 'Preparing':
      return 'preparing';

    case 'Ready for Pickup':
      return 'ready';

    case 'Completed':
      return 'completed';

    case 'Cancelled':
      return 'cancelled';

    default:
      return 'received';
  }
}

/* =========================================================
   MAP SUPABASE ORDER
========================================================= */

function mapOrder(
  order: any,
  dbItems: any[] = []
): TrackedOrder {
  const items: CartItem[] = dbItems.map((item) => ({
    food: {
      id: item.product_id ?? item.id ?? '',
      name: item.product_name ?? item.item_name ?? 'Food Item',
      description: '',
      price: Number(item.unit_price ?? 0),
      category: 'Snacks',
      image: '',
      available: true,
      isVeg: true,
    },

    quantity: Number(item.quantity ?? 1),

    customNotes:
      item.custom_notes ?? undefined,
  }));

  return {
    id: order.id,

    orderNumber:
      order.order_number,

    customerName:
      order.customer_name,

    customerPhone:
      order.customer_phone,

    pickupTime:
      order.pickup_time,

    specialInstructions:
      order.special_instructions ?? null,

    subtotal:
      Number(order.subtotal ?? 0),

    total:
      Number(order.total ?? 0),

    paymentMethod:
      order.payment_method ?? 'pay_at_counter',

    status:
      normalizeOrderStatus(order.status),

    createdAt:
      order.created_at,

    updatedAt:
      order.updated_at,

    items,
  };
}

/* =========================================================
   CREATE ORDER
========================================================= */

export async function createOrder(
  input: CreateOrderInput
): Promise<TrackedOrder> {
  const browserId = getBrowserId();

  if (!browserId) {
    throw new Error(
      'Browser ID could not be created.'
    );
  }

  const cartItems = input.cartItems;

  if (!cartItems || cartItems.length === 0) {
    throw new Error(
      'Your cart is empty.'
    );
  }

  const customerName =
    input.customerName.trim();

  const customerPhone =
    input.customerPhone.replace(/\D/g, '');

  if (!customerName) {
    throw new Error(
      'Please enter your name.'
    );
  }

  if (customerPhone.length !== 10) {
    throw new Error(
      'Please enter a valid 10-digit phone number.'
    );
  }

  /* -------------------------------------------------------
     Calculate subtotal
  ------------------------------------------------------- */

  const subtotal =
    cartItems.reduce(
      (total, item) =>
        total +
        Number(item.food.price) *
          Number(item.quantity),
      0
    );

  const total = subtotal;

  /* -------------------------------------------------------
     IDs
  ------------------------------------------------------- */

  const orderId =
    generateOrderId();

  const orderNumber =
    `KF-${Date.now()
      .toString()
      .slice(-6)}`;

  /* -------------------------------------------------------
     Pickup time
  ------------------------------------------------------- */

  const pickupTime =
    convertPickupTimeToISO(
      input.pickupTime
    );

  /* -------------------------------------------------------
     Insert order
  ------------------------------------------------------- */

  const {
    data: order,
    error: orderError,
  } = await supabase
    .from('orders')
    .insert({
      id: orderId,

      order_number:
        orderNumber,

      browser_id:
        browserId,

      customer_name:
        customerName,

      customer_phone:
        customerPhone,

      pickup_time:
        pickupTime,

      special_instructions:
        input.specialInstructions?.trim() ||
        null,

      subtotal,

      total,

      payment_method:
        'pay_at_counter',

      status:
        'received',
    })
    .select()
    .single();

  if (orderError) {
    console.error(
      'Order creation error:',
      orderError
    );

    throw new Error(
      orderError.message
    );
  }

  /* -------------------------------------------------------
     Prepare order items
  ------------------------------------------------------- */

  const orderItems =
    cartItems.map((item) => ({
      order_id: orderId,

      product_id:
        item.food.id,

      product_name:
        item.food.name,

      // Your existing DB requires this column
      item_name:
        item.food.name,

      quantity:
        item.quantity,

      unit_price:
        item.food.price,

      total_price:
        item.food.price *
        item.quantity,

      custom_notes:
        item.customNotes || null,
    }));

  /* -------------------------------------------------------
     Insert order items
  ------------------------------------------------------- */

  const {
    data: insertedItems,
    error: itemsError,
  } = await supabase
    .from('order_items')
    .insert(orderItems)
    .select();

  if (itemsError) {
    console.error(
      'Order items error:',
      itemsError
    );

    // Rollback order
    await supabase
      .from('orders')
      .delete()
      .eq('id', orderId)
      .eq('browser_id', browserId);

    throw new Error(
      itemsError.message
    );
  }

  /* -------------------------------------------------------
     Clear local cart
  ------------------------------------------------------- */

  clearCart();

  /* -------------------------------------------------------
     Save last order ID
  ------------------------------------------------------- */

  saveLastOrderId(orderId);

  /* -------------------------------------------------------
     Return order
  ------------------------------------------------------- */

  return mapOrder(
    order,
    insertedItems ?? []
  );
}

/* =========================================================
   GET ORDER
========================================================= */

export async function getOrderFromSupabase(
  searchValue: string
): Promise<TrackedOrder | null> {
  const browserId =
    getBrowserId();

  if (!browserId) {
    return null;
  }

  const value =
    searchValue.trim();

  if (!value) {
    return null;
  }

  let order: any = null;

  const isUuid =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      value
    );

  if (isUuid) {
    const {
      data,
      error,
    } = await supabase
      .from('orders')
      .select('*')
      .eq('browser_id', browserId)
      .eq('id', value)
      .maybeSingle();

    if (error) {
      throw new Error(
        error.message
      );
    }

    order = data;
  }

  if (!order) {
    const {
      data,
      error,
    } = await supabase
      .from('orders')
      .select('*')
      .eq('browser_id', browserId)
      .eq(
        'order_number',
        value.toUpperCase()
      )
      .maybeSingle();

    if (error) {
      throw new Error(
        error.message
      );
    }

    order = data;
  }

  if (!order) {
    return null;
  }

  const {
    data: items,
    error: itemsError,
  } = await supabase
    .from('order_items')
    .select('*')
    .eq('order_id', order.id)
    .order('created_at', {
      ascending: true,
    });

  if (itemsError) {
    throw new Error(
      itemsError.message
    );
  }

  return mapOrder(
    order,
    items ?? []
  );
}

/* =========================================================
   GET ALL ORDERS OF CURRENT BROWSER
========================================================= */

export async function getOrdersByBrowserId(): Promise<
  TrackedOrder[]
> {
  const browserId =
    getBrowserId();

  if (!browserId) {
    return [];
  }

  const {
    data: orders,
    error,
  } = await supabase
    .from('orders')
    .select('*')
    .eq('browser_id', browserId)
    .order('created_at', {
      ascending: false,
    });

  if (error) {
    throw new Error(
      error.message
    );
  }

  if (!orders?.length) {
    return [];
  }

  const orderIds =
    orders.map(
      (order) => order.id
    );

  const {
    data: items,
    error: itemsError,
  } = await supabase
    .from('order_items')
    .select('*')
    .in(
      'order_id',
      orderIds
    )
    .order('created_at', {
      ascending: true,
    });

  if (itemsError) {
    throw new Error(
      itemsError.message
    );
  }

  return orders.map((order) => {
    const orderItems =
      (items ?? []).filter(
        (item) =>
          item.order_id ===
          order.id
      );

    return mapOrder(
      order,
      orderItems
    );
  });
}

/* =========================================================
   UPDATE ORDER STATUS
========================================================= */

export async function updateOrderStatus(
  orderId: string,
  status: OrderStatus
): Promise<TrackedOrder | null> {
  const browserId =
    getBrowserId();

  if (!browserId) {
    throw new Error(
      'Browser ID not found.'
    );
  }

  const dbStatus =
    toDbStatus(status);

  const {
    data: order,
    error,
  } = await supabase
    .from('orders')
    .update({
      status: dbStatus,
    })
    .eq('id', orderId)
    .eq('browser_id', browserId)
    .select()
    .maybeSingle();

  if (error) {
    throw new Error(
      error.message
    );
  }

  if (!order) {
    return null;
  }

  const {
    data: items,
  } = await supabase
    .from('order_items')
    .select('*')
    .eq('order_id', orderId);

  return mapOrder(
    order,
    items ?? []
  );
}

/* =========================================================
   REALTIME
========================================================= */

export function subscribeToOrder(
  orderId: string,
  callback: (
    order: TrackedOrder
  ) => void
) {
  const browserId =
    getBrowserId();

  if (!browserId) {
    return () => {};
  }

  // Each caller must get its own channel. App and OrderTracking can
  // subscribe to the same order at the same time; reusing the topic makes
  // Supabase return an already-subscribed channel, where .on() throws.
  const subscriptionId =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

  const channel =
    supabase.channel(
      `order-${orderId}-${browserId}-${subscriptionId}`
    );

  channel.on(
    'postgres_changes',
    {
      event: 'UPDATE',
      schema: 'public',
      table: 'orders',
      filter: `id=eq.${orderId}`,
    },
    async (payload) => {
      const updatedOrder =
        payload.new;

      if (
        updatedOrder.browser_id !==
        browserId
      ) {
        return;
      }

      const {
        data: items,
      } = await supabase
        .from('order_items')
        .select('*')
        .eq(
          'order_id',
          orderId
        );

      callback(
        mapOrder(
          updatedOrder,
          items ?? []
        )
      );
    }
  );

  channel.subscribe();

  return () => {
    supabase.removeChannel(
      channel
    );
  };
}

/* =========================================================
   GET DB STATUS
========================================================= */

export async function getDbStatus(
  orderId: string
): Promise<string | null> {
  const browserId =
    getBrowserId();

  if (!browserId) {
    return null;
  }

  const {
    data,
    error,
  } = await supabase
    .from('orders')
    .select('status')
    .eq('id', orderId)
    .eq('browser_id', browserId)
    .maybeSingle();

  if (error) {
    console.error(
      'Get status error:',
      error
    );

    return null;
  }

  return data?.status ?? null;
}