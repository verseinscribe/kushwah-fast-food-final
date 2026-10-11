
import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
} from 'lucide-react';

import {
  getRestaurantInfo,
  RestaurantInfo,
} from '../services/restaurantService';

interface AboutProps {
  setActiveTab: (tab: string) => void;
}

export const About: React.FC<AboutProps> = ({ setActiveTab }) => {
  const [info, setInfo] = useState<RestaurantInfo | null>(null);

  useEffect(() => {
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

    loadRestaurantInfo();

    const syncInfo = () => {
      loadRestaurantInfo();
    };

    window.addEventListener(
      'kushwah-info-update',
      syncInfo
    );

    return () => {
      window.removeEventListener(
        'kushwah-info-update',
        syncInfo
      );
    };
  }, []);

  const tagline =
    info?.tagline || 'Good Food Good Mood';

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">

      {/* Header Banner */}
      <div className="text-center max-w-2xl mx-auto space-y-3">

        <span className="text-xs font-bold text-[#4AB4D9] uppercase tracking-widest block">
          Our Brand Story
        </span>

        <h1 className="text-3xl sm:text-5xl font-black text-[#0F172A] font-serif">
          About Kushwah Fast Food
        </h1>

        {/* Dynamic Supabase Tagline */}
        <p className="text-base font-semibold text-[#4AB4D9]">
          "{tagline}"
        </p>

      </div>

      {/* Main Story Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">

        <div className="relative rounded-3xl overflow-hidden shadow-xl border-4 border-white">

          <img
            src="https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80"
            alt="Kushwah Fast Food Kitchen"
            referrerPolicy="no-referrer"
            className="w-full h-80 sm:h-96 object-cover"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />

          <div className="absolute bottom-6 left-6 right-6 text-white space-y-1">

            <span className="text-xs font-bold text-[#4AB4D9] uppercase tracking-wider block">
              Established with passion
            </span>

            <span className="text-xl font-bold font-serif">
              Fresh Fast Food Every Day
            </span>

          </div>
        </div>

        <div className="space-y-4 text-sm text-[#64748B] leading-relaxed">

          <h2 className="text-2xl font-black text-[#0F172A] font-serif">
            Serving Taste, Speed & Smiles
          </h2>

          <p>
            Welcome to <strong>Kushwah Fast Food</strong>, your go-to destination for mouth-watering fast food crafted with uncompromised quality and authentic flavors.
          </p>

          <p>
            From hot mozzarella cheese pizzas and golden crispy veg burgers to wok-tossed Chow Mein, butter-loaded Pav Bhaji, and refreshing thick Dahi Lassi, our kitchen uses only 100% fresh, pure vegetarian ingredients.
          </p>

          <div className="pt-2 space-y-2">

            {[
              '100% Pure Vegetarian Kitchen',
              'Fresh Daily Dough & Handcrafted Sauces',
              'Hygienic Preparation Standards',
              'Quick Counter Pickup System',
            ].map((feat) => (

              <div
                key={feat}
                className="flex items-center gap-2 font-bold text-[#0F172A] text-xs"
              >
                <CheckCircle2 className="w-4 h-4 text-[#4AB4D9] shrink-0" />

                <span>
                  {feat}
                </span>
              </div>

            ))}

          </div>
        </div>
      </div>

      {/* Core Values Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-6">

        <div className="bg-white p-6 rounded-3xl border border-[#E2E8F0] shadow-xs space-y-2 text-center">

          <div className="w-12 h-12 bg-[#EBF7FC] text-[#4AB4D9] rounded-2xl flex items-center justify-center mx-auto text-xl font-bold">
            🌱
          </div>

          <h3 className="font-bold text-[#0F172A] text-base font-serif">
            Pure Veg Assurance
          </h3>

          <p className="text-xs text-[#64748B]">
            Dedicated 100% vegetarian preparation using cold-pressed oils and farm-fresh produce.
          </p>

        </div>

        <div className="bg-white p-6 rounded-3xl border border-[#E2E8F0] shadow-xs space-y-2 text-center">

          <div className="w-12 h-12 bg-[#EBF7FC] text-[#4AB4D9] rounded-2xl flex items-center justify-center mx-auto text-xl font-bold">
            🔥
          </div>

          <h3 className="font-bold text-[#0F172A] text-base font-serif">
            Made Fresh To Order
          </h3>

          <p className="text-xs text-[#64748B]">
            We never pre-cook or reheat. Every pizza, burger, and Maggi is prepared fresh on order.
          </p>

        </div>

        <div className="bg-white p-6 rounded-3xl border border-[#E2E8F0] shadow-xs space-y-2 text-center">

          <div className="w-12 h-12 bg-[#EBF7FC] text-[#4AB4D9] rounded-2xl flex items-center justify-center mx-auto text-xl font-bold">
            🏷️
          </div>

          <h3 className="font-bold text-[#0F172A] text-base font-serif">
            Affordable Delights
          </h3>

          <p className="text-xs text-[#64748B]">
            Delicious restaurant-grade fast food priced fairly so everyone can enjoy daily.
          </p>

        </div>

      </div>

      {/* Bottom CTA */}
      <div className="bg-[#4AB4D9] text-white p-8 rounded-3xl text-center space-y-4 shadow-xl border border-[#3BA2C7]">

        <h2 className="text-2xl font-black font-serif">
          Hungry for something delicious?
        </h2>

        <p className="text-xs sm:text-sm text-white/90 max-w-lg mx-auto">
          Explore our complete digital menu, add items to your cart, and place a quick pickup order today!
        </p>

        <button
          onClick={() => {
            setActiveTab('menu');

            window.scrollTo({
              top: 0,
              behavior: 'smooth',
            });
          }}
          className="px-8 py-3.5 bg-white hover:bg-slate-100 text-[#4AB4D9] font-bold text-xs rounded-2xl shadow-md transition-all cursor-pointer"
        >
          Explore Digital Menu
        </button>

      </div>

    </div>
  );
};

