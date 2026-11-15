import React, { useState, useEffect } from 'react';
import { ArrowLeft, Clock, Flame, ShoppingBag, Plus, Minus, Check, ShieldCheck, Sparkles } from 'lucide-react';
import { FoodItem } from '../types';
import { addToCart, getCart, updateCartQuantity } from '../services/storage';
import { getMenuItems as getSupabaseMenuItems } from '../services/menuService';

interface FoodDetailProps {
  itemId?: string;
  foodItem?: FoodItem | null;
  onBack: () => void;
  onOpenCart: () => void;
}

export const FoodDetail: React.FC<FoodDetailProps> = ({
  itemId,
  foodItem: initialItem,
  onBack,
  onOpenCart,
}) => {
  const [item, setItem] = useState<FoodItem | null>(initialItem || null);
  const [quantity, setQuantity] = useState<number>(1);
  const [customNotes, setCustomNotes] = useState<string>('');
  const [addedSuccess, setAddedSuccess] = useState<boolean>(false);
  const [cartItems, setCartItems] = useState(getCart());

  useEffect(() => {
    if (!initialItem && itemId) {
      (async () => {
        try {
        const items = await getSupabaseMenuItems();
        const found = items.find((i) => i.id === itemId);
        if (found) setItem(found as FoodItem);
        } catch (error) {
          console.error('Failed to load food item:', error);
        }
      })();
    }
  }, [itemId, initialItem]);

  useEffect(() => {
    const sync = () => setCartItems(getCart());
    window.addEventListener('kushwah-cart-update', sync);
    return () => window.removeEventListener('kushwah-cart-update', sync);
  }, []);

  if (!item) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <h2 className="text-xl font-bold text-gray-900">Food Item Not Found</h2>
        <button
          onClick={onBack}
          className="px-4 py-2 bg-[#4AB4D9] hover:bg-[#3BA2C7] text-white text-xs font-bold rounded-xl cursor-pointer"
        >
          Back to Menu
        </button>
      </div>
    );
  }

  const handleAdd = () => {
    addToCart(item, quantity, customNotes.trim() || undefined);
    setAddedSuccess(true);
    setTimeout(() => {
      setAddedSuccess(false);
    }, 1500);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Back Button */}
      <button
        onClick={onBack}
        className="inline-flex items-center gap-2 text-xs font-bold text-[#0F172A] hover:text-[#4AB4D9] bg-white px-3.5 py-2 rounded-xl border border-[#E2E8F0] shadow-xs transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Menu</span>
      </button>

      {/* Main Food Detail Card */}
      <div className="bg-white rounded-3xl border border-[#E2E8F0] overflow-hidden shadow-md grid grid-cols-1 md:grid-cols-2 gap-0">
        
        {/* Left: Food Image */}
        <div className="relative h-72 md:h-full bg-[#F1F5F9]">
          <img
            src={item.image}
            alt={item.name}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute top-4 left-4 flex items-center gap-2">
            <div className="w-6 h-6 bg-white rounded-md p-0.5 border border-emerald-600 flex items-center justify-center shadow-xs">
              <div className="w-3 h-3 rounded-full bg-emerald-600" />
            </div>
            <span className="bg-[#4AB4D9]/90 backdrop-blur-md text-white text-xs font-bold px-3 py-1 rounded-xl">
              {item.category}
            </span>
          </div>
        </div>

        {/* Right: Details & Purchase controls */}
        <div className="p-6 sm:p-8 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-xs font-bold text-[#4AB4D9] uppercase tracking-widest block mb-1">
                  100% Fresh Fast Food
                </span>
                <h1 className="text-2xl sm:text-3xl font-black text-[#0F172A] font-serif">
                  {item.name}
                </h1>
              </div>
              <span className="text-2xl font-bold text-[#4AB4D9]">₹{item.price}</span>
            </div>

            {/* Badges */}
            <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-[#64748B] pt-2 border-t border-[#E2E8F0]">
              {item.prepTime && (
                <div className="flex items-center gap-1.5 bg-[#EBF7FC] text-[#0F172A] px-3 py-1.5 rounded-xl border border-[#CBD5E1]">
                  <Clock className="w-3.5 h-3.5 text-[#4AB4D9]" />
                  <span>Prep: {item.prepTime}</span>
                </div>
              )}
              {item.spiceLevel && item.spiceLevel !== 'None' && (
                <div className="flex items-center gap-1.5 bg-red-50 text-red-600 px-3 py-1.5 rounded-xl border border-red-200">
                  <Flame className="w-3.5 h-3.5 text-red-600 fill-current" />
                  <span>Spice: {item.spiceLevel}</span>
                </div>
              )}
              {item.calories && (
                <div className="flex items-center gap-1.5 bg-[#EBF7FC] text-[#4AB4D9] px-3 py-1.5 rounded-xl border border-[#CBD5E1]">
                  <Sparkles className="w-3.5 h-3.5 text-[#4AB4D9]" />
                  <span>{item.calories}</span>
                </div>
              )}
            </div>

            {/* Description */}
            <p className="text-sm text-[#64748B] leading-relaxed bg-[#F8FAFC] p-4 rounded-2xl border border-[#E2E8F0]">
              {item.description}
            </p>

            {/* Custom Notes */}
            <div>
              <label className="block text-xs font-bold text-[#0F172A] mb-1.5">
                Special Instructions (e.g., extra cheese, no onions)
              </label>
              <input
                type="text"
                value={customNotes}
                onChange={(e) => setCustomNotes(e.target.value)}
                placeholder="Add cooking preferences..."
                className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] focus:outline-none focus:ring-2 focus:ring-[#4AB4D9]/20 focus:border-[#4AB4D9] bg-[#F8FAFC]"
              />
            </div>
          </div>

          {/* Action Row */}
          <div className="pt-4 border-t border-[#E2E8F0] flex flex-col sm:flex-row items-center gap-4">
            {/* Quantity */}
            <div className="flex items-center justify-between w-full sm:w-auto gap-3 bg-[#EBF7FC] p-1.5 rounded-2xl border border-[#CBD5E1]">
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="w-9 h-9 rounded-xl bg-white text-[#4AB4D9] flex items-center justify-center font-bold shadow-2xs hover:bg-[#D0E8F2] cursor-pointer"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-8 text-center text-base font-bold text-[#0F172A]">
                {quantity}
              </span>
              <button
                onClick={() => setQuantity(quantity + 1)}
                className="w-9 h-9 rounded-xl bg-white text-[#4AB4D9] flex items-center justify-center font-bold shadow-2xs hover:bg-[#D0E8F2] cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            {/* Add to Cart Button */}
            <button
              onClick={handleAdd}
              disabled={!item.available}
              className={`w-full flex-1 py-3.5 px-6 rounded-2xl text-sm font-bold shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer ${
                addedSuccess
                  ? 'bg-emerald-600 text-white'
                  : 'bg-[#4AB4D9] text-white hover:bg-[#3BA2C7]'
              }`}
            >
              {addedSuccess ? (
                <>
                  <Check className="w-5 h-5" />
                  <span>Added to Cart!</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="w-5 h-5" />
                  <span>Add ₹{item.price * quantity} to Cart</span>
                </>
              )}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
