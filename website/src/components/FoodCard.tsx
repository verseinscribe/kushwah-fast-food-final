import React from 'react';
import { Plus, Minus, Clock, Flame, ShoppingBag, Eye } from 'lucide-react';
import { FoodItem } from '../types';

interface FoodCardProps {
  item: FoodItem;
  cartQuantity: number;
  onAddToCart: (item: FoodItem) => void;
  onUpdateQuantity: (itemId: string, quantity: number) => void;
  onOpenDetails: (item: FoodItem) => void;
}

export const FoodCard: React.FC<FoodCardProps> = ({
  item,
  cartQuantity,
  onAddToCart,
  onUpdateQuantity,
  onOpenDetails,
}) => {
  return (
    <div
      id={`food-card-${item.id}`}
      className={`group food-card-motion bg-white rounded-2xl overflow-hidden border transition-all duration-300 flex flex-col justify-between ${
        item.available
          ? 'border-[#E2E8F0] hover:border-[#4AB4D9] hover:shadow-lg'
          : 'border-[#E2E8F0] opacity-75 bg-[#F8FAFC]'
      }`}
    >
      {/* Top Image Box */}
      <div className="relative aspect-4/3 overflow-hidden bg-[#F1F5F9] cursor-pointer" onClick={() => onOpenDetails(item)}>
        <img
          src={item.image}
          alt={item.name}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />

        {/* Overlay Dark Shadow Gradient for Badges */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/20 pointer-events-none" />

        {/* Veg Badge & Category Badge */}
        <div className="absolute top-3 left-3 flex items-center gap-2">
          {/* Green Veg Icon */}
          <div className="w-5 h-5 bg-white rounded-md p-0.5 border border-emerald-600 flex items-center justify-center shadow-xs" title="100% Pure Vegetarian">
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-600" />
          </div>

          <span className="bg-black/60 backdrop-blur-md text-white text-[11px] font-bold px-2.5 py-1 rounded-full border border-white/20">
            {item.category}
          </span>
        </div>

        {/* Popular Tag / Prep Time */}
        <div className="absolute top-3 right-3 flex items-center gap-1.5">
          {item.isPopular && (
            <span className="bg-[#4AB4D9] text-white text-[10px] font-bold uppercase px-2.5 py-1 rounded-full shadow-xs tracking-wider">
              Popular
            </span>
          )}
        </div>

        {/* Price Tag Overlay at Bottom Right of Image */}
        <div className="absolute bottom-3 right-3 bg-white/95 backdrop-blur-md px-3 py-1 rounded-xl shadow-md border border-[#E2E8F0]">
          <span className="text-sm font-black text-[#4AB4D9]">₹{item.price}</span>
        </div>

        {/* Quick View Hover Hint */}
        <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
          <span className="bg-white text-[#4AB4D9] text-xs font-bold px-3.5 py-1.5 rounded-full shadow-lg flex items-center gap-1.5 transform translate-y-2 group-hover:translate-y-0 transition-transform">
            <Eye className="w-3.5 h-3.5 text-[#4AB4D9]" />
            Quick View
          </span>
        </div>
      </div>

      {/* Card Content Body */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          {/* Title and Spice */}
          <div className="flex items-start justify-between gap-2 mb-1.5">
            <h3
              onClick={() => onOpenDetails(item)}
              className="text-base font-bold text-[#0F172A] group-hover:text-[#4AB4D9] transition-colors line-clamp-1 cursor-pointer font-serif"
            >
              {item.name}
            </h3>
            {item.spiceLevel && item.spiceLevel !== 'None' && (
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-0.5 shrink-0 ${
                  item.spiceLevel === 'Spicy'
                    ? 'bg-red-50 text-red-600 border border-red-200'
                    : 'bg-amber-50 text-amber-700 border border-amber-200'
                }`}
                title={`Spice Level: ${item.spiceLevel}`}
              >
                <Flame className="w-3 h-3 fill-current" />
                {item.spiceLevel}
              </span>
            )}
          </div>

          {/* Description */}
          <p className="text-xs text-[#64748B] line-clamp-2 leading-relaxed mb-3">
            {item.description}
          </p>
        </div>

        {/* Footer Meta & Cart Action */}
        <div className="pt-3 border-t border-[#E2E8F0] flex items-center justify-between gap-2 mt-2">
          {/* Prep Time */}
          {item.prepTime && (
            <div className="flex items-center gap-1 text-[11px] font-medium text-[#64748B]">
              <Clock className="w-3.5 h-3.5 text-[#64748B]" />
              <span>{item.prepTime}</span>
            </div>
          )}

          {/* Add to Cart / Quantity Control */}
          {!item.available ? (
            <span className="text-xs font-bold text-red-600 bg-red-50 px-2.5 py-1 rounded-lg border border-red-200">
              Out of Stock
            </span>
          ) : cartQuantity > 0 ? (
            <div className="flex items-center bg-[#EBF7FC] border border-[#CBD5E1] rounded-xl overflow-hidden shadow-xs">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onUpdateQuantity(item.id, cartQuantity - 1);
                }}
                className="w-8 h-8 flex items-center justify-center text-[#4AB4D9] hover:bg-[#D0E8F2] font-bold transition-colors cursor-pointer"
                id={`decrease-card-${item.id}`}
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="w-7 text-center font-bold text-xs text-[#0F172A]">
                {cartQuantity}
              </span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onUpdateQuantity(item.id, cartQuantity + 1);
                }}
                className="w-8 h-8 flex items-center justify-center text-[#4AB4D9] hover:bg-[#D0E8F2] font-bold transition-colors cursor-pointer"
                id={`increase-card-${item.id}`}
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onAddToCart(item);
              }}
              id={`add-btn-${item.id}`}
              className="px-4 py-2 bg-[#4AB4D9] hover:bg-[#3BA2C7] text-white text-xs font-bold rounded-xl shadow-xs hover:shadow-md hover:scale-102 active:scale-98 transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>ADD</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
