export type CategoryName =
  | 'Pizza'
  | 'Burger'
  | 'Chinese'
  | 'Maggi'
  | 'Snacks'
  | 'Drinks'
  | 'Combos';

export interface FoodItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: CategoryName;
  image: string;
  available: boolean;
  isVeg: boolean;
  prepTime?: string;
  isPopular?: boolean;
  spiceLevel?: 'Mild' | 'Medium' | 'Spicy' | 'None';
  calories?: string;
}

export interface CartItem {
  food: FoodItem;
  quantity: number;
  customNotes?: string;
}

export type OrderStatus =
  | 'Order Received'
  | 'Accepted'
  | 'Preparing'
  | 'Ready for Pickup'
  | 'Completed'
  | 'Cancelled';

export interface Order {
  id: string;
  customerName: string;
  phone: string;
  pickupTime: string;
  specialInstructions?: string;
  items: CartItem[];
  subtotal: number;
  tax: number;
  total: number;
  status: OrderStatus;
  createdAt: string;
  paymentMethod: 'Pay at Counter';
  estimatedMinutes: number;
}

export interface RestaurantInfo {
  name: string;
  tagline: string;
  phone: string;
  whatsapp: string;
  address: string;
  hours: string;
  announcement: string;
  isOpen: boolean;
}
