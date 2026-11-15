import React, { useEffect, useState } from 'react';
import {
  Utensils,
  Phone,
  MapPin,
  Heart,
  ShieldCheck,
  MessageCircle,
} from 'lucide-react';
import {
  getRestaurantInfo,
  RestaurantInfo,
} from '../services/restaurantService';

interface FooterProps {
  setActiveTab: (tab: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ setActiveTab }) => {
  const [info, setInfo] = useState<RestaurantInfo | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadRestaurantInfo = async () => {
      try {
        const data = await getRestaurantInfo();
        setInfo(data);
      } catch (error) {
        console.error('Failed to load restaurant information:', error);
      } finally {
        setLoading(false);
      }
    };

    loadRestaurantInfo();
  }, []);

  const handleNav = (tab: string) => {
    setActiveTab(tab);
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  const restaurantName =
    info?.restaurant_name || 'Kushwah Fast Food';

  const phone = info?.phone || '';
  const whatsapp = info?.whatsapp || '';
  const address =
    info?.address || 'Address not available';
  const hours =
    info?.hours || 'Opening hours not available';

  return (
    <footer className="footer-premium bg-[#0F172A] text-white/80 pt-16 pb-12 border-t border-[#1E293B]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">

          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">

              <div className="w-10 h-10 rounded-xl bg-[#4AB4D9] flex items-center justify-center text-white shadow-md">
                <Utensils className="w-5 h-5 stroke-[2.5]" />
              </div>

              <span className="text-2xl font-black text-white tracking-tight font-serif">
                {restaurantName}
              </span>

            </div>

            <p className="text-sm text-white/70 leading-relaxed">
              Fresh food prepared with care and served hot,
              delicious, and ready for pickup.
            </p>

            <div className="inline-flex items-center gap-2 bg-white/10 border border-white/10 text-[#4AB4D9] px-3.5 py-1.5 rounded-full text-xs font-semibold">

              <span className="w-2 h-2 rounded-full bg-[#4AB4D9] animate-pulse" />

              <span>
                {loading
                  ? 'Loading hours...'
                  : hours}
              </span>

            </div>
          </div>

          {/* Quick Navigation */}
          <div>
            <h3 className="text-[#4AB4D9] font-bold text-xs uppercase tracking-widest mb-4 font-sans">
              Quick Navigation
            </h3>

            <ul className="space-y-2.5 text-sm font-medium">

              {[
                {
                  id: 'home',
                  label: 'Home Page',
                },
                {
                  id: 'menu',
                  label: 'Explore Digital Menu',
                },
                {
                  id: 'about',
                  label: 'About Kushwah Fast Food',
                },
                {
                  id: 'contact',
                  label: 'Location & Contact',
                },
                {
                  id: 'track',
                  label: 'Track Order Status',
                },
              ].map((link) => (
                <li key={link.id}>
                  <button
                    onClick={() => handleNav(link.id)}
                    className="hover:text-[#4AB4D9] transition-colors flex items-center gap-2 text-white/80 cursor-pointer"
                  >
                    <span className="text-[#4AB4D9] text-xs">
                      ›
                    </span>

                    {link.label}
                  </button>
                </li>
              ))}

            </ul>
          </div>

          {/* Popular Items */}
          <div>
            <h3 className="text-[#4AB4D9] font-bold text-xs uppercase tracking-widest mb-4 font-sans">
              Popular Items
            </h3>

            <ul className="space-y-2.5 text-sm text-white/70">

              <li className="flex justify-between items-center">
                <span>Margherita & Veg Pizza</span>
                <span className="text-xs bg-white/10 text-[#4AB4D9] px-2 py-0.5 rounded-full">
                  from ₹99
                </span>
              </li>

              <li className="flex justify-between items-center">
                <span>Veg & Cheese Burger</span>
                <span className="text-xs bg-white/10 text-[#4AB4D9] px-2 py-0.5 rounded-full">
                  from ₹50
                </span>
              </li>

              <li className="flex justify-between items-center">
                <span>Chow Mein & Hakka Noodles</span>
                <span className="text-xs bg-white/10 text-[#4AB4D9] px-2 py-0.5 rounded-full">
                  from ₹50
                </span>
              </li>

              <li className="flex justify-between items-center">
                <span>Cheese & Masala Maggi</span>
                <span className="text-xs bg-white/10 text-[#4AB4D9] px-2 py-0.5 rounded-full">
                  from ₹30
                </span>
              </li>

              <li className="flex justify-between items-center">
                <span>Butter Pav Bhaji</span>
                <span className="text-xs bg-white/10 text-[#4AB4D9] px-2 py-0.5 rounded-full">
                  from ₹50
                </span>
              </li>

              <li className="flex justify-between items-center">
                <span>Thick Dahi Lassi</span>
                <span className="text-xs bg-white/10 text-[#4AB4D9] px-2 py-0.5 rounded-full">
                  from ₹30
                </span>
              </li>

            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-[#4AB4D9] font-bold text-xs uppercase tracking-widest mb-4 font-sans">
              Visit & Pickup
            </h3>

            <div className="space-y-3 text-sm text-white/70">

              {/* Address */}
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#4AB4D9] shrink-0 mt-1" />

                <span>
                  {loading
                    ? 'Loading address...'
                    : address}
                </span>
              </div>

              {/* Phone */}
              {phone && (
                <div className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-[#4AB4D9] shrink-0" />

                  <a
                    href={`tel:${phone}`}
                    className="hover:text-white transition-colors"
                  >
                    {phone}
                  </a>
                </div>
              )}

              {/* WhatsApp */}
              {whatsapp && (
                <div className="flex items-center gap-2.5">
                  <MessageCircle className="w-4 h-4 text-[#4AB4D9] shrink-0" />

                  <a
                    href={`https://wa.me/${whatsapp.replace(
                      /[^0-9]/g,
                      ''
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#4AB4D9] hover:underline"
                  >
                    WhatsApp Quick Order
                  </a>
                </div>
              )}

              {/* Pickup */}
              <div className="pt-2">
                <div className="bg-white/10 border border-white/10 p-3.5 rounded-2xl text-xs text-white/90 flex items-center gap-2">

                  <ShieldCheck className="w-4 h-4 text-[#4AB4D9] shrink-0" />

                  <span>
                    Pickup Orders • Pay at Counter on Collection
                  </span>

                </div>
              </div>

            </div>
          </div>
        </div>

        {/* Bottom */}
        <div className="pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between text-xs text-white/60 gap-4">

          <p>
            © {new Date().getFullYear()} {restaurantName}.
            All rights reserved.
          </p>

          <div className="flex items-center gap-1.5 text-white/70">

            <span>
              Made with fresh ingredients & passion for food
            </span>

            <Heart className="w-3.5 h-3.5 text-[#4AB4D9] fill-[#4AB4D9] inline" />

          </div>

        </div>

      </div>
    </footer>
  );
};