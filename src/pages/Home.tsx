import React, { useState, useEffect } from 'react';
import {
  Utensils,
  ArrowRight,
  Sparkles,
  ShieldCheck,
  Clock,
  Flame,
  ChevronRight,
  CheckCircle2,
  Phone,
  MapPin,
  ShoppingBag,
  Award,
} from 'lucide-react';

import { CATEGORIES } from '../data/mockData';
import { FoodItem } from '../types';

import {
  addToCart,
  getCart,
  updateCartQuantity,
} from '../services/storage';

import {
  getRestaurantInfo,
  RestaurantInfo,
} from '../services/restaurantService';

import { getMenuItems as getSupabaseMenuItems } from '../services/menuService';
import { FoodCard } from '../components/FoodCard';

import heroImage from '../assets/images/hero_food_banner_1786466019245.jpg';

interface HomeProps {
  setActiveTab: (tab: string) => void;
  setSelectedCategory: (cat: string) => void;
  onOpenDetails: (item: FoodItem) => void;
}


export const Home: React.FC<HomeProps> = ({
  setActiveTab,
  setSelectedCategory,
  onOpenDetails,
}) => {
  const [popularItems, setPopularItems] = useState<FoodItem[]>([]);
  const [cartItems, setCartItems] = useState(getCart());
  const [info, setInfo] = useState<RestaurantInfo | null>(null);

  useEffect(() => {
    const loadPopularItems = async () => {
      try {
        const items = await getSupabaseMenuItems();

        const popular = items
          .filter((item) => item.isPopular || item.price < 100)
          .slice(0, 8);

        setPopularItems(popular as FoodItem[]);
      } catch (error) {
        console.error('Failed to load menu from Supabase:', error);
      }
    };

    const loadRestaurantInfo = async () => {
      try {
        const data = await getRestaurantInfo();
        setInfo(data);
      } catch (error) {
        console.error(
          'Failed to load restaurant information:',
          error
        );
      }
    };

    loadPopularItems();
    loadRestaurantInfo();

    const syncCart = () => {
      setCartItems(getCart());
    };

    const syncMenu = () => {
      loadPopularItems();
    };

    const syncInfo = () => {
      loadRestaurantInfo();
    };

    window.addEventListener(
      'kushwah-cart-update',
      syncCart
    );

    window.addEventListener(
      'kushwah-menu-update',
      syncMenu
    );

    window.addEventListener(
      'kushwah-info-update',
      syncInfo
    );

    return () => {
      window.removeEventListener(
        'kushwah-cart-update',
        syncCart
      );

      window.removeEventListener(
        'kushwah-menu-update',
        syncMenu
      );

      window.removeEventListener(
        'kushwah-info-update',
        syncInfo
      );
    };
  }, []);

  const handleCategoryClick = (categoryName: string) => {
    setSelectedCategory(categoryName);
    setActiveTab('menu');

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  const getQuantityInCart = (itemId: string) => {
    const found = cartItems.find(
      (ci) => ci.food.id === itemId
    );

    return found ? found.quantity : 0;
  };

  const tagline =
    info?.tagline || 'Delicious Food • Good Mood';

  const address =
    info?.address || 'Address not available';

  const hours =
    info?.hours || 'Opening hours not available';

  const phone =
    info?.phone || '';

  return (
    <div className="site-home space-y-16 pb-16">

      {/* HERO SECTION */}
      <section className="hero-panel relative overflow-hidden bg-[#4AB4D9] text-white rounded-3xl mx-4 sm:mx-6 lg:mx-8 my-4 shadow-xl border border-[#3BA2C7]">

        {/* Background Image Overlay */}
        <div className="absolute inset-0 z-0 opacity-15 mix-blend-overlay">
          <img
            src={heroImage}
            alt="Kushwah Fast Food Hero"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-6 py-16 sm:py-24 lg:py-28 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">

          {/* Hero Left Copy */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">

            <div className="inline-flex items-center gap-2 bg-white/20 border border-white/30 text-white px-4 py-2 rounded-full text-xs font-bold uppercase tracking-widest backdrop-blur-md shadow-xs">
              <Sparkles className="w-4 h-4 text-white" />

              <span>
                Fresh Fast Food • 100% Quality Assurance
              </span>
            </div>

            <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-white font-serif leading-tight">
              Delicious Food, <br className="hidden sm:inline" />

              <span className="text-white underline decoration-white/40">
                Made Fresh
              </span>
            </h1>

            {/* Dynamic Supabase Tagline */}
            <p className="text-lg sm:text-2xl font-bold text-white/95 font-sans tracking-wide">
              "{tagline}"
            </p>

            <p className="text-sm sm:text-base text-white/90 max-w-xl mx-auto lg:mx-0 leading-relaxed">
              Order hot Margherita pizzas, crunchy veg burgers, spicy Chow Mein, butter-loaded Pav Bhaji, and creamy Dahi Lassi online for quick counter pickup!
            </p>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-4">

              <button
                onClick={() => {
                  setActiveTab('menu');

                  window.scrollTo({
                    top: 0,
                    behavior: 'smooth',
                  });
                }}
                id="hero-order-now-btn"
                className="w-full sm:w-auto px-8 py-4 bg-white text-[#4AB4D9] font-black text-base rounded-2xl shadow-lg hover:bg-slate-50 hover:scale-102 active:scale-98 transition-all flex items-center justify-center gap-3 cursor-pointer"
              >
                <ShoppingBag className="w-5 h-5" />

                <span>
                  Order Now
                </span>

                <ArrowRight className="w-5 h-5" />
              </button>

              <button
                onClick={() => {
                  setActiveTab('menu');

                  window.scrollTo({
                    top: 0,
                    behavior: 'smooth',
                  });
                }}
                id="hero-view-menu-btn"
                className="w-full sm:w-auto px-8 py-4 bg-white/15 hover:bg-white/25 text-white border border-white/30 font-bold text-base rounded-2xl backdrop-blur-md transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>
                  View Full Menu
                </span>
              </button>

            </div>

            {/* Trust Badges */}
            <div className="pt-6 border-t border-white/20 flex flex-wrap items-center justify-center lg:justify-start gap-6 text-xs text-white/90 font-semibold">

              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-white" />
                <span>
                  Fresh & Hygienic
                </span>
              </div>

              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-white" />
                <span>
                  Pay at Counter
                </span>
              </div>

              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-white" />
                <span>
                  Ready in ~15 Mins
                </span>
              </div>

            </div>
          </div>

          {/* Hero Right Visual Banner */}
          <div className="lg:col-span-5 relative">

            <div className="relative mx-auto max-w-md rounded-3xl overflow-hidden shadow-2xl border-4 border-white/20 group">

              <img
                src={heroImage}
                alt="Delicious Kushwah Fast Food"
                referrerPolicy="no-referrer"
                className="w-full h-80 sm:h-96 object-cover group-hover:scale-105 transition-transform duration-700"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />

              {/* Float Badge */}
              <div className="absolute bottom-6 left-6 right-6 bg-white text-[#0F172A] p-4 rounded-2xl shadow-xl flex items-center justify-between border border-[#E2E8F0]">

                <div className="flex items-center gap-3">

                  <div className="w-10 h-10 rounded-xl bg-[#EBF7FC] text-[#4AB4D9] flex items-center justify-center font-bold text-xl">
                    🍕
                  </div>

                  <div>
                    <span className="text-xs font-bold text-[#4AB4D9] uppercase tracking-wider block">
                      Best Seller
                    </span>

                    <span className="text-sm font-bold text-[#0F172A] font-serif">
                      Mix Veg Cheese Pizza
                    </span>
                  </div>

                </div>

                <span className="text-lg font-black text-[#4AB4D9]">
                  ₹120
                </span>

              </div>
            </div>
          </div>

        </div>
      </section>

      {/* POPULAR CATEGORIES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E2E8F0] pb-4">

          <div>
            <span className="text-xs font-bold text-[#4AB4D9] uppercase tracking-widest block mb-1">
              Explore Our Menu
            </span>

            <h2 className="text-2xl sm:text-3xl font-black text-[#0F172A] font-serif">
              Popular Categories
            </h2>
          </div>

          <button
            onClick={() => {
              setActiveTab('menu');

              window.scrollTo({
                top: 0,
                behavior: 'smooth',
              });
            }}
            className="text-xs font-bold text-[#4AB4D9] hover:text-[#3BA2C7] flex items-center gap-1 group cursor-pointer"
          >
            <span>
              View All Categories
            </span>

            <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>

        </div>

        {/* Category Cards Grid */}
        <div className="grid stagger-grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-4">

          {CATEGORIES.map((cat) => (
            <button
              key={cat.name}
              onClick={() => handleCategoryClick(cat.name)}
              id={`home-cat-${cat.name}`}
              className="group bg-white p-4 rounded-2xl border border-[#E2E8F0] hover:border-[#4AB4D9] hover:shadow-md text-center transition-all duration-200 flex flex-col items-center justify-center space-y-2 cursor-pointer"
            >

              <div className="w-14 h-14 rounded-2xl bg-[#EBF7FC] group-hover:bg-[#4AB4D9] group-hover:text-white text-3xl flex items-center justify-center transition-all duration-300 shadow-inner">
                {cat.icon}
              </div>

              <span className="text-sm font-bold text-[#1E293B] group-hover:text-[#4AB4D9] transition-colors">
                {cat.name}
              </span>

            </button>
          ))}

        </div>
      </section>

      {/* POPULAR FOOD ITEMS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E2E8F0] pb-4">

          <div>
            <span className="text-xs font-bold text-[#4AB4D9] uppercase tracking-widest block mb-1">
              Customer Favorites
            </span>

            <h2 className="text-2xl sm:text-3xl font-black text-[#0F172A] font-serif">
              Popular Food Items
            </h2>
          </div>

          <button
            onClick={() => {
              setActiveTab('menu');

              window.scrollTo({
                top: 0,
                behavior: 'smooth',
              });
            }}
            className="text-xs font-bold text-[#4AB4D9] hover:text-[#3BA2C7] flex items-center gap-1 group cursor-pointer"
          >
            <span>
              View Full Menu
            </span>

            <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>

        </div>

        {/* Food Items Grid */}
        <div className="grid stagger-grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">

          {popularItems.map((item) => (
            <FoodCard
              key={item.id}
              item={item}
              cartQuantity={getQuantityInCart(item.id)}
              onAddToCart={(food) => addToCart(food, 1)}
              onUpdateQuantity={(id, qty) =>
                updateCartQuantity(id, qty)
              }
              onOpenDetails={onOpenDetails}
            />
          ))}

        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="bg-[#EBF7FC]/60 border-y border-[#E2E8F0] py-16">

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">

          <div className="text-center max-w-2xl mx-auto space-y-2">

            <span className="text-xs font-bold text-[#4AB4D9] uppercase tracking-widest">
              Easy Pickup Process
            </span>

            <h2 className="text-3xl font-black text-[#0F172A] font-serif">
              How Ordering Works
            </h2>

            <p className="text-xs sm:text-sm text-[#475569]">
              No long waiting lines! Order online in 4 quick steps and pick up fresh at our counter.
            </p>

          </div>

          <div className="grid stagger-grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">

            {[
              {
                step: '01',
                title: 'Select Food',
                desc: 'Browse our digital menu and choose your favorite fast food items.',
                icon: '🍕',
              },
              {
                step: '02',
                title: 'Place Pickup Order',
                desc: 'Fill your name and preferred pickup time at checkout.',
                icon: '📝',
              },
              {
                step: '03',
                title: 'Track Status',
                desc: 'Get your unique Order ID (e.g., KF-1001) and view live status updates.',
                icon: '⏱️',
              },
              {
                step: '04',
                title: 'Pick Up & Pay',
                desc: 'Collect hot fresh food at Kushwah Fast Food counter and pay by cash/UPI.',
                icon: '🛍️',
              },
            ].map((st) => (
              <div
                key={st.step}
                className="bg-white p-6 rounded-2xl border border-[#E2E8F0] shadow-xs relative space-y-3"
              >

                <span className="text-4xl font-black text-[#CBD5E1] absolute top-4 right-4 font-serif">
                  {st.step}
                </span>

                <div className="w-12 h-12 rounded-2xl bg-[#EBF7FC] text-2xl flex items-center justify-center">
                  {st.icon}
                </div>

                <h3 className="text-lg font-bold text-[#0F172A] font-serif">
                  {st.title}
                </h3>

                <p className="text-xs text-[#64748B] leading-relaxed">
                  {st.desc}
                </p>

              </div>
            ))}

          </div>
        </div>
      </section>

      {/* WHY CHOOSE US */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">

        <div className="text-center max-w-2xl mx-auto space-y-2">

          <span className="text-xs font-bold text-[#4AB4D9] uppercase tracking-widest">
            Our Commitment
          </span>

          <h2 className="text-3xl font-black text-[#0F172A] font-serif">
            Why Food Lovers Choose Kushwah Fast Food
          </h2>

        </div>

        <div className="grid stagger-grid grid-cols-1 md:grid-cols-3 gap-8">

          <div className="bg-white p-8 rounded-3xl border border-[#E2E8F0] shadow-xs space-y-3 text-center">

            <div className="w-14 h-14 rounded-2xl bg-[#EBF7FC] text-[#4AB4D9] flex items-center justify-center mx-auto text-2xl">
              🌱
            </div>

            <h3 className="text-lg font-bold text-[#0F172A] font-serif">
              100% Pure Veg & Fresh
            </h3>

            <p className="text-xs text-[#64748B] leading-relaxed">
              We prepare every dish using fresh daily dough, farm-fresh vegetables, and premium mozzarella cheese.
            </p>

          </div>

          <div className="bg-white p-8 rounded-3xl border border-[#E2E8F0] shadow-xs space-y-3 text-center">

            <div className="w-14 h-14 rounded-2xl bg-[#EBF7FC] text-[#4AB4D9] flex items-center justify-center mx-auto text-2xl">
              🔥
            </div>

            <h3 className="text-lg font-bold text-[#0F172A] font-serif">
              Super Fast Preparation
            </h3>

            <p className="text-xs text-[#64748B] leading-relaxed">
              Our expert chefs begin preparing your order immediately so your meal is steaming hot on pickup.
            </p>

          </div>

          <div className="bg-white p-8 rounded-3xl border border-[#E2E8F0] shadow-xs space-y-3 text-center">

            <div className="w-14 h-14 rounded-2xl bg-[#EBF7FC] text-[#4AB4D9] flex items-center justify-center mx-auto text-2xl">
              💰
            </div>

            <h3 className="text-lg font-bold text-[#0F172A] font-serif">
              Unbeatable Prices
            </h3>

            <p className="text-xs text-[#64748B] leading-relaxed">
              Enjoy gourmet Margherita pizza starting at ₹99, burgers at ₹50, and thick lassi at just ₹30.
            </p>

          </div>

        </div>
      </section>

      {/* RESTAURANT INFORMATION & CONTACT BOX */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        <div className="bg-[#4AB4D9] text-white p-8 sm:p-12 rounded-3xl shadow-xl relative overflow-hidden grid grid-cols-1 lg:grid-cols-12 gap-8 items-center border border-[#3BA2C7]">

          <div className="lg:col-span-8 space-y-4">

            <span className="text-xs font-bold uppercase tracking-widest text-white bg-white/20 px-3 py-1 rounded-full border border-white/30">
              Visit Counter
            </span>

            <h2 className="text-3xl font-black font-serif">
              Kushwah Fast Food Store Info
            </h2>

            <div className="space-y-2 text-sm text-white/90">

              <p className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-white shrink-0" />
                <span>
                  {address}
                </span>
              </p>

              <p className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-white shrink-0" />
                <span>
                  {hours}
                </span>
              </p>

              <p className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-white shrink-0" />
                <span>
                  Order Help Phone:{' '}
                  {phone || 'Phone not available'}
                </span>
              </p>

            </div>
          </div>

          <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-3">

            {phone && (
              <a
                href={`tel:${phone}`}
                className="w-full py-3.5 px-6 bg-white text-[#4AB4D9] font-bold rounded-xl text-center text-sm shadow-md hover:bg-slate-100 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Phone className="w-4 h-4" />

                <span>
                  Call Restaurant
                </span>
              </a>
            )}

            <button
              onClick={() => {
                setActiveTab('track');

                window.scrollTo({
                  top: 0,
                  behavior: 'smooth',
                });
              }}
              className="w-full py-3.5 px-6 bg-white/20 hover:bg-white/30 text-white font-bold rounded-xl text-center text-sm border border-white/30 backdrop-blur-md transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Clock className="w-4 h-4 text-white" />

              <span>
                Track Existing Order
              </span>
            </button>

          </div>
        </div>
      </section>

    </div>
  );
};