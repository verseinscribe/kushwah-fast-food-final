import React, { useState, useEffect } from 'react';
import { ShoppingBag, Trash2, Plus, Minus, ArrowLeft, ArrowRight, ShieldCheck, Utensils } from 'lucide-react';
import { CartItem } from '../types';
import {
  getCart,
  updateCartQuantity,
  removeFromCart,
  clearCart,
  getCartSubtotal,
} from '../services/storage';

interface CartProps {
  setActiveTab: (tab: string) => void;
}

export const Cart: React.FC<CartProps> = ({ setActiveTab }) => {
  const [cartItems, setCartItems] = useState<CartItem[]>(getCart());

  useEffect(() => {
    const syncCart = () => setCartItems(getCart());
    window.addEventListener('kushwah-cart-update', syncCart);
    return () => window.removeEventListener('kushwah-cart-update', syncCart);
  }, []);

  const subtotal = getCartSubtotal();
  const tax = 0; // ₹0 / included for simple pickup
  const total = subtotal + tax;

  if (cartItems.length === 0) {
    return (
      <div className="site-page site-cart-empty max-w-2xl mx-auto px-4 py-16 text-center space-y-6">
        <div className="w-24 h-24 bg-[#EBF7FC] text-[#4AB4D9] rounded-full flex items-center justify-center mx-auto border border-[#CBD5E1]">
          <ShoppingBag className="w-12 h-12 stroke-[1.5]" />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-black text-[#0F172A] font-serif">Your Cart is Empty</h2>
          <p className="text-xs sm:text-sm text-[#64748B] max-w-md mx-auto leading-relaxed">
            You haven't added any delicious food to your cart yet. Explore our digital menu for fresh pizza, burgers, noodles, and lassi!
          </p>
        </div>
        <button
          onClick={() => {
            setActiveTab('menu');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          id="cart-explore-menu-btn"
          className="px-8 py-3.5 bg-[#4AB4D9] hover:bg-[#3BA2C7] text-white font-bold text-sm rounded-2xl shadow-md transition-all inline-flex items-center gap-2 cursor-pointer"
        >
          <Utensils className="w-4 h-4" />
          <span>Explore Digital Menu</span>
        </button>
      </div>
    );
  }

  return (
    <div className="site-page site-cart max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Title Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E2E8F0] pb-4">
        <div>
          <span className="text-xs font-bold text-[#4AB4D9] uppercase tracking-widest block mb-1">
            Review Selection
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-[#0F172A] font-serif">
            Your Food Cart ({cartItems.reduce((acc, i) => acc + i.quantity, 0)} items)
          </h1>
        </div>

        <button
          onClick={() => clearCart()}
          id="clear-cart-btn"
          className="text-xs font-bold text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100 px-3.5 py-2 rounded-xl border border-red-200 transition-colors flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Clear Cart</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left: Cart Items List */}
        <div className="lg:col-span-7 space-y-4">
          {cartItems.map((item) => (
            <div
              key={item.food.id}
              id={`cart-item-${item.food.id}`}
              className="bg-white p-4 sm:p-5 rounded-2xl border border-[#E2E8F0] shadow-xs flex gap-4 items-center justify-between"
            >
              {/* Item Image */}
              <img
                src={item.food.image}
                alt={item.food.name}
                referrerPolicy="no-referrer"
                className="w-20 h-20 sm:w-24 sm:h-24 object-cover rounded-xl shrink-0 bg-[#F1F5F9]"
              />

              {/* Item Info */}
              <div className="flex-1 min-w-0 space-y-1">
                <div className="flex items-center gap-1.5">
                  <div className="w-3.5 h-3.5 bg-white border border-emerald-600 rounded-xs flex items-center justify-center">
                    <div className="w-1.5 h-1.5 bg-emerald-600 rounded-full" />
                  </div>
                  <span className="text-[10px] font-bold text-[#64748B] uppercase">
                    {item.food.category}
                  </span>
                </div>
                <h3 className="text-sm sm:text-base font-bold text-[#0F172A] truncate font-serif">
                  {item.food.name}
                </h3>
                <span className="text-sm font-black text-[#4AB4D9] block">
                  ₹{item.food.price}
                </span>

                {item.customNotes && (
                  <p className="text-[11px] text-[#0F172A] bg-[#F8FAFC] px-2 py-0.5 rounded-md border border-[#E2E8F0] truncate mt-1">
                    Note: {item.customNotes}
                  </p>
                )}
              </div>

              {/* Quantity Controls & Remove */}
              <div className="flex flex-col items-end gap-3 shrink-0">
                <button
                  onClick={() => removeFromCart(item.food.id)}
                  id={`remove-cart-${item.food.id}`}
                  className="text-[#94A3B8] hover:text-red-600 p-1 rounded-lg transition-colors cursor-pointer"
                  title="Remove Item"
                >
                  <Trash2 className="w-4 h-4" />
                </button>

                <div className="flex items-center bg-[#EBF7FC] border border-[#CBD5E1] rounded-xl overflow-hidden">
                  <button
                    onClick={() => updateCartQuantity(item.food.id, item.quantity - 1)}
                    className="w-7 h-7 flex items-center justify-center text-[#4AB4D9] hover:bg-[#D0E8F2] font-bold cursor-pointer"
                    id={`decrease-cart-page-${item.food.id}`}
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-6 text-center text-xs font-bold text-[#0F172A]">
                    {item.quantity}
                  </span>
                  <button
                    onClick={() => updateCartQuantity(item.food.id, item.quantity + 1)}
                    className="w-7 h-7 flex items-center justify-center text-[#4AB4D9] hover:bg-[#D0E8F2] font-bold cursor-pointer"
                    id={`increase-cart-page-${item.food.id}`}
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <span className="text-xs font-bold text-[#0F172A]">
                  ₹{item.food.price * item.quantity}
                </span>
              </div>
            </div>
          ))}

          {/* Continue Shopping Button */}
          <button
            onClick={() => {
              setActiveTab('menu');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="w-full py-3 border border-[#E2E8F0] hover:bg-[#F8FAFC] text-[#0F172A] font-bold text-xs rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Add More Food Items</span>
          </button>
        </div>

        {/* Right: Order Summary */}
        <div className="lg:col-span-5 bg-white p-6 sm:p-8 rounded-3xl border border-[#E2E8F0] shadow-sm space-y-6">
          <h2 className="text-lg font-black text-[#0F172A] font-serif border-b border-[#E2E8F0] pb-3">
            Order Total
          </h2>

          <div className="space-y-3 text-sm font-medium text-[#64748B]">
            <div className="flex justify-between">
              <span>Items Subtotal</span>
              <span className="text-[#0F172A] font-bold">₹{subtotal}</span>
            </div>
            <div className="flex justify-between">
              <span>Packaging & Pickup Fee</span>
              <span className="text-emerald-700 font-bold">FREE</span>
            </div>
            <div className="flex justify-between">
              <span>Estimated GST Tax</span>
              <span className="text-[#0F172A] font-bold">₹0 (Included)</span>
            </div>
            <div className="pt-3 border-t border-[#E2E8F0] flex justify-between items-center text-base font-black text-[#0F172A]">
              <span>Grand Total</span>
              <span className="text-2xl text-[#4AB4D9]">₹{total}</span>
            </div>
          </div>

          <div className="bg-[#EBF7FC] border border-[#CBD5E1] p-3.5 rounded-2xl text-xs text-[#0F172A] space-y-1">
            <div className="flex items-center gap-1.5 font-bold text-[#0F172A]">
              <ShieldCheck className="w-4 h-4 text-[#4AB4D9]" />
              <span>Counter Pickup & Cash/UPI Payment</span>
            </div>
            <p className="text-[#64748B] text-[11px] leading-relaxed">
              Pay at counter when picking up your fresh order at Kushwah Fast Food.
            </p>
          </div>

          <button
            onClick={() => {
              setActiveTab('checkout');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            id="proceed-to-checkout-btn"
            className="w-full py-4 bg-[#4AB4D9] hover:bg-[#3BA2C7] text-white font-bold text-sm rounded-2xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Proceed to Checkout</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

      </div>

    </div>
  );
};
