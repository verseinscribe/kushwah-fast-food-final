import React, { useEffect, useState } from 'react';
import { User, Phone, Clock, FileText, CheckCircle2, ShieldCheck, ArrowRight, Utensils } from 'lucide-react';
import { Order } from '../types';
import { getCart, getCartSubtotal } from '../services/storage';
import { createOrder } from '../services/orderService';
import { getCustomerProfile, saveCustomerProfile } from '../services/browserService';
interface CheckoutProps {
  setActiveTab: (tab: string) => void;
  onOrderPlaced: (order: Order) => void;
}

export const Checkout: React.FC<CheckoutProps> = ({
  setActiveTab,
  onOrderPlaced,
}) => {
  const cart = getCart();
  const subtotal = getCartSubtotal();

  const [customerName, setCustomerName] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [pickupTime, setPickupTime] = useState<string>('As soon as possible (~15 mins)');
  const [specialInstructions, setSpecialInstructions] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  useEffect(() => {
    const saved = getCustomerProfile();
    if (saved) {
      setCustomerName(saved.name || '');
      setPhone(saved.phone || '');
    }
  }, []);


  if (cart.length === 0) {
    return (
      <div className="site-page site-checkout-empty max-w-xl mx-auto px-4 py-16 text-center space-y-4">
        <h2 className="text-2xl font-black text-gray-900 font-serif">No Items to Checkout</h2>
        <p className="text-xs text-gray-500">Your cart is empty. Please add food items before checking out.</p>
        <button
          onClick={() => setActiveTab('menu')}
          className="px-6 py-3 bg-[#4AB4D9] hover:bg-[#3BA2C7] text-white font-bold text-xs rounded-xl shadow-md cursor-pointer"
        >
          View Menu
        </button>
      </div>
    );
  }

const handleSubmitOrder = async (e: React.FormEvent) => {
  e.preventDefault();

  if (!customerName.trim()) {
    setErrorMsg('Please enter your full name.');
    return;
  }

  if (!phone.trim() || phone.trim().length !== 10) {
    setErrorMsg('Please enter a valid 10-digit mobile phone number.');
    return;
  }

  if (cart.length === 0) {
    setErrorMsg('Your cart is empty.');
    return;
  }

  setErrorMsg('');
  setIsSubmitting(true);

  try {
    const newOrder = await createOrder({
      customerName: customerName.trim(),

      // IMPORTANT
      customerPhone: phone.trim(),

      pickupTime,

      specialInstructions:
        specialInstructions.trim() || undefined,

      // IMPORTANT
      cartItems: cart,
    });

    saveCustomerProfile({
      name: customerName.trim(),
      phone: phone.trim(),
    });

    setIsSubmitting(false);

    onOrderPlaced(newOrder as any);
  } catch (error) {
    console.error(
      'Failed to place order:',
      error
    );

    setIsSubmitting(false);

    setErrorMsg(
      error instanceof Error
        ? error.message
        : 'Unable to place order. Please try again.'
    );
  }

};

  return (
    <div className="site-page site-checkout max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Page Title */}
      <div className="border-b border-[#E2E8F0] pb-4">
        <span className="text-xs font-bold text-[#4AB4D9] uppercase tracking-widest block mb-1">
          Counter Pickup Order
        </span>
        <h1 className="text-2xl sm:text-3xl font-black text-[#0F172A] font-serif">
          Checkout & Pickup Details
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Form Column */}
        <form onSubmit={handleSubmitOrder} className="lg:col-span-7 bg-white p-6 sm:p-8 rounded-3xl border border-[#E2E8F0] shadow-sm space-y-6">
          <h2 className="text-lg font-black text-[#0F172A] font-serif border-b border-[#E2E8F0] pb-3">
            Customer Information
          </h2>

          {errorMsg && (
            <div className="p-3.5 bg-red-50 border border-red-200 text-red-600 text-xs font-bold rounded-xl animate-shake">
              ⚠️ {errorMsg}
            </div>
          )}

          {/* Name Field */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-[#0F172A]">
              Your Full Name <span className="text-red-600">*</span>
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="e.g. Rahul Sharma"
                className="w-full text-xs pl-10 pr-4 py-3 rounded-xl border border-[#E2E8F0] focus:outline-none focus:ring-2 focus:ring-[#4AB4D9]/20 focus:border-[#4AB4D9] bg-[#F8FAFC]"
                id="checkout-name-input"
              />
            </div>
          </div>

          {/* Phone Field */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-[#0F172A]">
              Mobile Phone Number <span className="text-red-600">*</span>
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="e.g. 9876543210"
                maxLength={10}
                className="w-full text-xs pl-10 pr-4 py-3 rounded-xl border border-[#E2E8F0] focus:outline-none focus:ring-2 focus:ring-[#4AB4D9]/20 focus:border-[#4AB4D9] bg-[#F8FAFC]"
                id="checkout-phone-input"
              />
            </div>
            <p className="text-[11px] text-[#64748B]">Used for pickup notifications & status tracking</p>
          </div>

          {/* Pickup Time Option */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-[#0F172A]">
              Preferred Pickup Time
            </label>
            <div className="relative">
              <Clock className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <select
                value={pickupTime}
                onChange={(e) => setPickupTime(e.target.value)}
                className="w-full text-xs pl-10 pr-4 py-3 rounded-xl border border-[#E2E8F0] focus:outline-none focus:ring-2 focus:ring-[#4AB4D9]/20 focus:border-[#4AB4D9] bg-[#F8FAFC]"
                id="checkout-pickup-time-select"
              >
                <option value="As soon as possible (~15 mins)">As soon as possible (~15 mins)</option>
                <option value="In 30 mins">In 30 mins</option>
                <option value="In 45 mins">In 45 mins</option>
                <option value="In 1 hour">In 1 hour</option>
              </select>
            </div>
          </div>

          {/* Special Instructions */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-[#0F172A]">
              Special Instructions (Optional)
            </label>
            <div className="relative">
              <FileText className="w-4 h-4 text-[#64748B] absolute left-3.5 top-3" />
              <textarea
                value={specialInstructions}
                onChange={(e) => setSpecialInstructions(e.target.value)}
                rows={2}
                placeholder="e.g. Make Chow Mein extra spicy, pack sauce separately..."
                className="w-full text-xs pl-10 pr-4 py-2.5 rounded-xl border border-[#E2E8F0] focus:outline-none focus:ring-2 focus:ring-[#4AB4D9]/20 focus:border-[#4AB4D9] bg-[#F8FAFC]"
                id="checkout-instructions-textarea"
              />
            </div>
          </div>

          {/* Payment Method Display */}
          <div className="pt-2 border-t border-[#E2E8F0]">
            <label className="block text-xs font-bold text-[#0F172A] mb-2">
              Payment Method
            </label>
            <div className="p-4 rounded-2xl bg-[#EBF7FC] border-2 border-[#CBD5E1] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#4AB4D9] text-white flex items-center justify-center font-bold text-lg">
                  💵
                </div>
                <div>
                  <span className="text-sm font-bold text-[#0F172A] block">
                    Pay at Counter
                  </span>
                  <span className="text-xs text-[#64748B]">
                    Pay via Cash or UPI (Google Pay / PhonePe) when picking up order.
                  </span>
                </div>
              </div>
              <CheckCircle2 className="w-6 h-6 text-[#4AB4D9] shrink-0" />
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            id="place-order-btn"
            className="w-full py-4 bg-[#4AB4D9] hover:bg-[#3BA2C7] text-white font-bold text-base rounded-2xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            {isSubmitting ? (
              <span>Placing Order...</span>
            ) : (
              <>
                <Utensils className="w-5 h-5" />
                <span>Place Pickup Order (₹{subtotal})</span>
              </>
            )}
          </button>
        </form>

        {/* Right Summary Column */}
        <div className="lg:col-span-5 bg-white p-6 rounded-3xl border border-[#E2E8F0] shadow-xs space-y-4">
          <h2 className="text-base font-black text-[#0F172A] font-serif border-b border-[#E2E8F0] pb-3">
            Order Items ({cart.length})
          </h2>

          <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
            {cart.map((item) => (
              <div key={item.food.id} className="flex items-center justify-between text-xs py-1 border-b border-[#F1F5F9]">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-[#4AB4D9] bg-[#EBF7FC] px-2 py-0.5 rounded-md">
                    {item.quantity}x
                  </span>
                  <div>
                    <span className="font-bold text-[#0F172A] block">{item.food.name}</span>
                    {item.customNotes && (
                      <span className="text-[10px] text-[#64748B]">({item.customNotes})</span>
                    )}
                  </div>
                </div>
                <span className="font-bold text-[#0F172A]">₹{item.food.price * item.quantity}</span>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-[#E2E8F0] flex justify-between items-center text-lg font-black text-[#0F172A]">
            <span>Total Payable</span>
            <span className="text-2xl text-[#4AB4D9]">₹{subtotal}</span>
          </div>

          <div className="bg-[#F8FAFC] border border-[#E2E8F0] p-3.5 rounded-xl text-xs text-[#64748B] flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Kushwah Fast Food guarantees fresh preparation on order receipt.</span>
          </div>
        </div>

      </div>

    </div>
  );
};
