import { CartItem, FoodItem, Order, OrderStatus, RestaurantInfo } from '../types';
import { INITIAL_FOOD_ITEMS, INITIAL_ORDERS, INITIAL_RESTAURANT_INFO } from '../data/mockData';

const STORAGE_KEYS = {
  CART: 'kushwah_cart_v1',
  ORDERS: 'kushwah_orders_v1',
  MENU: 'kushwah_menu_v1',
  INFO: 'kushwah_info_v1',
  ADMIN_AUTH: 'kushwah_admin_logged_in',
};

// Helper to safely dispatch custom events for reactivity
function notify(eventName: string) {
  window.dispatchEvent(new Event(eventName));
}

// ================= CART STORAGE =================
export function getCart(): CartItem[] {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.CART);
    return data ? JSON.parse(data) : [];
  } catch (err) {
    console.error('Error reading cart from localStorage', err);
    return [];
  }
}

export function saveCart(cart: CartItem[]) {
  try {
    localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart));
    notify('kushwah-cart-update');
  } catch (err) {
    console.error('Error saving cart to localStorage', err);
  }
}

export function addToCart(food: FoodItem, quantity: number = 1, customNotes?: string) {
  const currentCart = getCart();
  const existingIndex = currentCart.findIndex((item) => item.food.id === food.id);

  if (existingIndex > -1) {
    currentCart[existingIndex].quantity += quantity;
    if (customNotes) {
      currentCart[existingIndex].customNotes = customNotes;
    }
  } else {
    currentCart.push({
      food,
      quantity,
      customNotes,
    });
  }

  saveCart(currentCart);
}

export function updateCartQuantity(foodId: string, quantity: number) {
  let currentCart = getCart();
  if (quantity <= 0) {
    currentCart = currentCart.filter((item) => item.food.id !== foodId);
  } else {
    const item = currentCart.find((i) => i.food.id === foodId);
    if (item) {
      item.quantity = quantity;
    }
  }
  saveCart(currentCart);
}

export function removeFromCart(foodId: string) {
  const currentCart = getCart().filter((item) => item.food.id !== foodId);
  saveCart(currentCart);
}

export function clearCart() {
  saveCart([]);
}

export function getCartSubtotal(): number {
  return getCart().reduce((acc, item) => acc + item.food.price * item.quantity, 0);
}

export function getCartTotalCount(): number {
  return getCart().reduce((acc, item) => acc + item.quantity, 0);
}

// ================= MENU STORAGE =================
export function getMenuItems(): FoodItem[] {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.MENU);
    if (!data) {
      localStorage.setItem(STORAGE_KEYS.MENU, JSON.stringify(INITIAL_FOOD_ITEMS));
      return INITIAL_FOOD_ITEMS;
    }
    return JSON.parse(data);
  } catch (err) {
    console.error('Error reading menu items', err);
    return INITIAL_FOOD_ITEMS;
  }
}

export function saveMenuItems(items: FoodItem[]) {
  try {
    localStorage.setItem(STORAGE_KEYS.MENU, JSON.stringify(items));
    notify('kushwah-menu-update');
  } catch (err) {
    console.error('Error saving menu items', err);
  }
}

export function addMenuItem(newItem: Omit<FoodItem, 'id'>): FoodItem {
  const items = getMenuItems();
  const item: FoodItem = {
    ...newItem,
    id: 'f_' + Date.now() + Math.random().toString(36).substring(2, 5),
  };
  items.unshift(item);
  saveMenuItems(items);
  return item;
}

export function updateMenuItem(updatedItem: FoodItem) {
  const items = getMenuItems().map((item) =>
    item.id === updatedItem.id ? updatedItem : item
  );
  saveMenuItems(items);
}

export function toggleItemAvailability(id: string) {
  const items = getMenuItems().map((item) =>
    item.id === id ? { ...item, available: !item.available } : item
  );
  saveMenuItems(items);
}

export function deleteMenuItem(id: string) {
  const items = getMenuItems().filter((item) => item.id !== id);
  saveMenuItems(items);
}

// ================= ORDERS STORAGE =================
export function getOrders(): Order[] {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.ORDERS);
    if (!data) {
      localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(INITIAL_ORDERS));
      return INITIAL_ORDERS;
    }
    return JSON.parse(data);
  } catch (err) {
    console.error('Error reading orders', err);
    return INITIAL_ORDERS;
  }
}

export function saveOrders(orders: Order[]) {
  try {
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
    notify('kushwah-orders-update');
  } catch (err) {
    console.error('Error saving orders', err);
  }
}

export function placeOrder(orderData: {
  customerName: string;
  phone: string;
  pickupTime: string;
  specialInstructions?: string;
}): Order {
  const cart = getCart();
  const subtotal = getCartSubtotal();
  const tax = 0; // Tax included / 0 tax for simple pickup
  const total = subtotal + tax;

  const orders = getOrders();
  const nextNum = 1001 + orders.length;
  const orderId = `KF-${nextNum}`;

  const newOrder: Order = {
    id: orderId,
    customerName: orderData.customerName,
    phone: orderData.phone,
    pickupTime: orderData.pickupTime,
    specialInstructions: orderData.specialInstructions,
    items: cart,
    subtotal,
    tax,
    total,
    status: 'Order Received',
    createdAt: new Date().toISOString(),
    paymentMethod: 'Pay at Counter',
    estimatedMinutes: 15,
  };

  orders.unshift(newOrder);
  saveOrders(orders);
  clearCart();
  return newOrder;
}

export function updateOrderStatus(orderId: string, status: OrderStatus) {
  const orders = getOrders().map((ord) =>
    ord.id === orderId ? { ...ord, status } : ord
  );
  saveOrders(orders);
}

export function getOrderById(orderId: string): Order | undefined {
  const cleanId = orderId.trim().toUpperCase();
  const orders = getOrders();
  return orders.find(
    (o) =>
      o.id.toUpperCase() === cleanId ||
      o.phone === orderId.trim()
  );
}

// ================= RESTAURANT INFO STORAGE =================
export function getRestaurantInfo(): RestaurantInfo {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.INFO);
    if (!data) {
      localStorage.setItem(STORAGE_KEYS.INFO, JSON.stringify(INITIAL_RESTAURANT_INFO));
      return INITIAL_RESTAURANT_INFO;
    }
    return JSON.parse(data);
  } catch (err) {
    return INITIAL_RESTAURANT_INFO;
  }
}

export function saveRestaurantInfo(info: RestaurantInfo) {
  try {
    localStorage.setItem(STORAGE_KEYS.INFO, JSON.stringify(info));
    notify('kushwah-info-update');
  } catch (err) {
    console.error('Error saving restaurant info', err);
  }
}

// ================= ADMIN AUTH =================
export function isAdminLoggedIn(): boolean {
  return localStorage.getItem(STORAGE_KEYS.ADMIN_AUTH) === 'true';
}

export function setAdminLoggedIn(status: boolean) {
  if (status) {
    localStorage.setItem(STORAGE_KEYS.ADMIN_AUTH, 'true');
  } else {
    localStorage.removeItem(STORAGE_KEYS.ADMIN_AUTH);
  }
  notify('kushwah-admin-auth-update');
}
