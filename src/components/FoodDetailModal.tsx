import React, { useState, useEffect } from 'react';
import { X, Plus, Minus, Flame, Clock, ShoppingBag, Check, Sparkles } from 'lucide-react';
import { FoodItem } from '../types';

interface FoodDetailModalProps {
  item: FoodItem | null;
  onClose: () => void;
  onAddToCart: (item: FoodItem, quantity: number, customNotes?: string) => void;
}

export const FoodDetailModal: React.FC<FoodDetailModalProps> = ({
  item,
  onClose,
  onAddToCart,
}) => {
  const [quantity, setQuantity] = useState<number>(1);
  const [customNotes, setCustomNotes] = useState<string>('');
  const [addedSuccess, setAddedSuccess] = useState<boolean>(false);

  useEffect(() => {
    setQuantity(1);
    setCustomNotes('');
    setAddedSuccess(false);
  }, [item]);

  if (!item) return null;

  const handleAdd = () => {
    onAddToCart(item, quantity, customNotes.trim() || undefined);
    setAddedSuccess(true);
    setTimeout(() => {
      setAddedSuccess(false);
      onClose();
    }, 600);
  };

  return (
    <div className="product-modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs animate-in fade-in duration-200" onClick={onClose}>
      <div
        className="product-modal-card bg-white rounded-3xl overflow-hidden max-w-lg w-full shadow-2xl border border-gray-100 relative animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          id="close-food-modal"
          className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-black/50 text-white hover:bg-black/70 flex items-center justify-center transition-colors backdrop-blur-md"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Food Image Banner */}
        <div className="relative h-64 sm:h-72 w-full bg-gray-100">
          <img
            src={item.image}
            alt={item.name}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

          {/* Badges on Image */}
          <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1">
                {/* Veg Badge */}
                <div className="w-5 h-5 bg-white rounded-md p-0.5 border border-emerald-600 flex items-center justify-center shadow-xs">
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-600" />
                </div>
                <span className="text-xs font-bold text-emerald-300 uppercase tracking-wider">
                  100% Pure Veg
                </span>
                <span className="text-white/60">•</span>
                <span className="text-xs font-semibold text-gray-200">
                  {item.category}
                </span>
              </div>
              <h2 className="text-2xl font-black text-white tracking-tight font-serif">
                {item.name}
              </h2>
            </div>
            <div className="text-right">
              <span className="text-2xl font-black text-[#4AB4D9]">
                ₹{item.price}
              </span>
            </div>
          </div>
        </div>

        {/* Modal Body Content */}
        <div className="p-6 space-y-5">
          {/* Attributes row */}
          <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-[#475569]">
            {item.prepTime && (
              <div className="flex items-center gap-1.5 bg-[#EBF7FC] px-3 py-1.5 rounded-xl border border-[#CBD5E1] text-[#4AB4D9]">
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
              <div className="flex items-center gap-1.5 bg-sky-50 text-[#4AB4D9] px-3 py-1.5 rounded-xl border border-sky-200">
                <Sparkles className="w-3.5 h-3.5 text-[#4AB4D9]" />
                <span>{item.calories}</span>
              </div>
            )}
          </div>

          {/* Full Description */}
          <p className="text-sm text-[#475569] leading-relaxed bg-[#F8FAFC] p-3.5 rounded-2xl border border-[#E2E8F0]">
            {item.description}
          </p>

          {/* Customization Notes Input */}
          <div>
            <label className="block text-xs font-bold text-[#0F172A] mb-1.5">
              Special Customization / Instructions (Optional)
            </label>
            <input
              type="text"
              value={customNotes}
              onChange={(e) => setCustomNotes(e.target.value)}
              placeholder="e.g., Less spicy, no onion, extra cheese, crispier..."
              className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] focus:outline-none focus:ring-2 focus:ring-[#4AB4D9]/20 focus:border-[#4AB4D9] bg-[#F8FAFC]"
            />
          </div>

          {/* Quantity and Add to Cart Action */}
          <div className="pt-3 border-t border-[#E2E8F0] flex items-center justify-between gap-4">
            {/* Quantity Selector */}
            <div className="flex items-center gap-3 bg-[#EBF7FC] p-1.5 rounded-2xl border border-[#CBD5E1]">
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="w-9 h-9 rounded-xl bg-white text-[#4AB4D9] hover:bg-[#D0E8F2] flex items-center justify-center font-bold shadow-2xs transition-colors cursor-pointer"
                id="modal-qty-decrease"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-8 text-center text-base font-bold text-[#0F172A]">
                {quantity}
              </span>
              <button
                onClick={() => setQuantity(quantity + 1)}
                className="w-9 h-9 rounded-xl bg-white text-[#4AB4D9] hover:bg-[#D0E8F2] flex items-center justify-center font-bold shadow-2xs transition-colors cursor-pointer"
                id="modal-qty-increase"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            {/* Submit Add to Cart Button */}
            <button
              onClick={handleAdd}
              disabled={!item.available || addedSuccess}
              id="modal-add-to-cart-btn"
              className={`flex-1 py-3.5 px-6 rounded-2xl text-sm font-bold shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer ${
                addedSuccess
                  ? 'bg-emerald-600 text-white'
                  : 'bg-[#4AB4D9] text-white hover:bg-[#3BA2C7] active:scale-98'
              }`}
            >
              {addedSuccess ? (
                <>
                  <Check className="w-5 h-5" />
                  <span>Added to Cart!</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="w-5 h-5 stroke-[2.5]" />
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
