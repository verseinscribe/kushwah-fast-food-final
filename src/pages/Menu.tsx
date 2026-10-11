import React, { useState, useEffect } from 'react';
import { Search, Filter, Flame, ShoppingBag, ArrowRight, Utensils, Check } from 'lucide-react';
import { FoodItem, CategoryName } from '../types';
import { CATEGORIES } from '../data/mockData';
import { FoodCard } from '../components/FoodCard';
import {
  getCart,
  addToCart,
  updateCartQuantity,
  getCartSubtotal,
  getCartTotalCount,
} from '../services/storage';

import { getMenuItems as getSupabaseMenuItems } from '../services/menuService';

interface MenuProps {
  selectedCategory: string;
  setSelectedCategory: (cat: string) => void;
  onOpenDetails: (item: FoodItem) => void;
  onOpenCart: () => void;
  setActiveTab: (tab: string) => void;
}

export const Menu: React.FC<MenuProps> = ({
  selectedCategory,
  setSelectedCategory,
  onOpenDetails,
  onOpenCart,
  setActiveTab,
}) => {
  const [items, setItems] = useState<FoodItem[]>([]);
  const [cartItems, setCartItems] = useState(getCart());
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<'recommended' | 'price-low' | 'price-high'>('recommended');
  const [vegOnly, setVegOnly] = useState<boolean>(false);

  useEffect(() => {
    const loadItems = async () => {
  try {
    const menu = await getSupabaseMenuItems();
    setItems(menu as FoodItem[]);
  } catch (error) {
    console.error('Failed to load menu from Supabase:', error);
  }
};
    const loadCart = () => setCartItems(getCart());

    loadItems();
    loadCart();

    window.addEventListener('kushwah-menu-update', loadItems);
    window.addEventListener('kushwah-cart-update', loadCart);

    return () => {
      window.removeEventListener('kushwah-menu-update', loadItems);
      window.removeEventListener('kushwah-cart-update', loadCart);
    };
  }, []);

  // Filter and sort items
  const filteredItems = items
    .filter((item) => {
      // Category filter
      if (selectedCategory !== 'All' && item.category !== selectedCategory) {
        return false;
      }
      // Search filter
      if (
        searchQuery.trim() &&
        !item.name.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !item.description.toLowerCase().includes(searchQuery.toLowerCase())
      ) {
        return false;
      }
      // Veg filter
      if (vegOnly && !item.isVeg) {
        return false;
      }
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'price-low') return a.price - b.price;
      if (sortBy === 'price-high') return b.price - a.price;
      // Default: recommended / popular
      if (a.isPopular && !b.isPopular) return -1;
      if (!a.isPopular && b.isPopular) return 1;
      return 0;
    });

  const getQuantityInCart = (itemId: string) => {
    const found = cartItems.find((ci) => ci.food.id === itemId);
    return found ? found.quantity : 0;
  };

  const totalCartCount = getCartTotalCount();
  const cartSubtotal = getCartSubtotal();

  return (
    <div className="site-page site-menu max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Menu Header Banner */}
      <div className="bg-[#4AB4D9] text-white p-6 sm:p-10 rounded-3xl shadow-xl space-y-3 relative overflow-hidden border border-[#3BA2C7]">
        <div className="relative z-10 max-w-2xl space-y-2">
          <span className="bg-white/20 backdrop-blur-md text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-widest inline-block border border-white/30">
            Digital Food Menu
          </span>
          <h1 className="text-3xl sm:text-4xl font-black font-serif tracking-tight">
            Kushwah Fast Food Menu
          </h1>
          <p className="text-xs sm:text-sm text-white/90 leading-relaxed">
            Choose from fresh Margherita pizzas, juicy burgers, spicy Chow Mein, cheese Maggi, crispy french fries, and chilled lassi.
          </p>
        </div>
      </div>

      {/* Search and Filters Bar */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[#E2E8F0] shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row items-center gap-3">
          
          {/* Search Input */}
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search pizza, burger, chow mein, maggi, lassi..."
              className="w-full text-sm pl-10 pr-4 py-2.5 rounded-xl border border-[#E2E8F0] focus:outline-none focus:ring-2 focus:ring-[#4AB4D9]/20 focus:border-[#4AB4D9] bg-[#F8FAFC]"
              id="menu-search-input"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-[#64748B] hover:text-[#0F172A]"
              >
                Clear
              </button>
            )}
          </div>

          {/* Sort Dropdown & Pure Veg Toggle */}
          <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-end">
            
            {/* Pure Veg Toggle */}
            <button
              onClick={() => setVegOnly(!vegOnly)}
              className={`px-3.5 py-2.5 rounded-xl text-xs font-bold border transition-all flex items-center gap-2 cursor-pointer ${
                vegOnly
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-300 shadow-xs'
                  : 'bg-[#F1F5F9] text-[#0F172A] border-[#E2E8F0] hover:bg-[#E2E8F0]'
              }`}
            >
              <div className="w-3.5 h-3.5 bg-white border border-emerald-600 rounded-sm flex items-center justify-center">
                <div className="w-1.5 h-1.5 bg-emerald-600 rounded-full" />
              </div>
              <span>Pure Veg Only</span>
            </button>

            {/* Sort Select */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="text-xs font-bold bg-[#F1F5F9] text-[#0F172A] border border-[#E2E8F0] rounded-xl px-3.5 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#4AB4D9]/20"
              id="menu-sort-select"
            >
              <option value="recommended">Recommended</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Category Pills Navigation */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none pt-2 border-t border-[#E2E8F0]">
          <button
            onClick={() => setSelectedCategory('All')}
            id="cat-tab-All"
            className={`px-4 py-2 rounded-xl text-xs font-bold shrink-0 transition-all cursor-pointer ${
              selectedCategory === 'All'
                ? 'bg-[#4AB4D9] text-white shadow-xs'
                : 'bg-[#F1F5F9] text-[#0F172A] hover:bg-[#E2E8F0]'
            }`}
          >
            All Items ({items.length})
          </button>

          {CATEGORIES.map((cat) => {
            const catCount = items.filter((i) => i.category === cat.name).length;
            const isSelected = selectedCategory === cat.name;
            return (
              <button
                key={cat.name}
                onClick={() => setSelectedCategory(cat.name)}
                id={`cat-tab-${cat.name}`}
                className={`px-4 py-2 rounded-xl text-xs font-bold shrink-0 transition-all flex items-center gap-1.5 cursor-pointer ${
                  isSelected
                    ? 'bg-[#4AB4D9] text-white shadow-xs'
                    : 'bg-[#F1F5F9] text-[#0F172A] hover:bg-[#E2E8F0]'
                }`}
              >
                <span>{cat.icon}</span>
                <span>{cat.name}</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${isSelected ? 'bg-white/20 text-white' : 'bg-[#CBD5E1] text-[#475569]'}`}>
                  {catCount}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Menu Food Items Grid */}
      {filteredItems.length === 0 ? (
        <div className="bg-white p-12 text-center rounded-3xl border border-[#E2E8F0] space-y-3">
          <div className="w-16 h-16 bg-[#EBF7FC] text-[#4AB4D9] rounded-full flex items-center justify-center mx-auto text-2xl">
            🔍
          </div>
          <h3 className="text-lg font-bold text-[#0F172A] font-serif">No Food Items Found</h3>
          <p className="text-xs text-[#64748B]">
            No food items matched your search or category filter. Try clearing filters.
          </p>
          <button
            onClick={() => {
              setSelectedCategory('All');
              setSearchQuery('');
              setVegOnly(false);
            }}
            className="px-4 py-2 bg-[#4AB4D9] text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid stagger-grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredItems.map((item) => (
            <FoodCard
              key={item.id}
              item={item}
              cartQuantity={getQuantityInCart(item.id)}
              onAddToCart={(food) => addToCart(food, 1)}
              onUpdateQuantity={(id, qty) => updateCartQuantity(id, qty)}
              onOpenDetails={onOpenDetails}
            />
          ))}
        </div>
      )}

      {/* Floating Bottom Cart Bar for Mobile / Quick Access */}
      {totalCartCount > 0 && (
        <div className="fixed bottom-4 left-4 right-4 z-40 max-w-lg mx-auto">
          <button
            onClick={onOpenCart}
            id="mobile-floating-cart-bar"
            className="w-full bg-[#4AB4D9] text-white p-4 rounded-2xl shadow-2xl border border-[#3BA2C7] flex items-center justify-between hover:scale-101 transition-transform cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white/20 text-white flex items-center justify-center font-bold text-sm">
                {totalCartCount}
              </div>
              <div className="text-left">
                <span className="text-xs font-medium text-white/90 block">
                  {totalCartCount} {totalCartCount === 1 ? 'item' : 'items'} in Cart
                </span>
                <span className="text-base font-black text-white">
                  Total: ₹{cartSubtotal}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 bg-white text-[#4AB4D9] text-xs font-bold px-4 py-2.5 rounded-xl shadow-sm hover:bg-slate-100">
              <span>View Cart</span>
              <ArrowRight className="w-4 h-4" />
            </div>
          </button>
        </div>
      )}

    </div>
  );
};
