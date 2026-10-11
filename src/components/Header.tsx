import React, { useEffect, useState } from 'react';
import {
  ShoppingBag,
  Utensils,
  Menu as MenuIcon,
  X,
  Phone,
} from 'lucide-react';

import { getCartTotalCount } from '../services/storage';
import {
  getRestaurantInfo,
  RestaurantInfo,
} from '../services/restaurantService';

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenCart: () => void;
  searchTerm?: string;
  setSearchTerm?: (term: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  onOpenCart,
}) => {
  const [cartCount, setCartCount] = useState<number>(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [info, setInfo] = useState<RestaurantInfo | null>(null);

  useEffect(() => {
    const loadRestaurantInfo = async () => {
      try {
        const data = await getRestaurantInfo();
        setInfo(data);
      } catch (error) {
        console.error('Failed to load restaurant information:', error);
      }
    };

    const updateCartCount = () => {
      setCartCount(getCartTotalCount());
    };

    loadRestaurantInfo();
    updateCartCount();

    window.addEventListener('kushwah-cart-update', updateCartCount);

    return () => {
      window.removeEventListener('kushwah-cart-update', updateCartCount);
    };
  }, []);

  const navItems = [
    { id: 'home', label: 'Home' },
    { id: 'menu', label: 'Menu' },
    { id: 'about', label: 'About Us' },
    { id: 'contact', label: 'Contact' },
    { id: 'track', label: 'Track Order' },
  ];

const phone = info?.phone || '';
const announcement = info?.announcement || '';
const tagline = info?.tagline || 'Delicious Food • Good Mood';

  const handleNavClick = (tabId: string) => {
    setActiveTab(tabId);
    setMobileMenuOpen(false);

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  return (
    <header className="header-glass sticky top-0 z-40 overflow-visible bg-white/90 backdrop-blur-md shadow-xs border-b border-[#E2E8F0]">
      {announcement && (
        <div className="bg-[#4AB4D9] text-white text-xs py-1.5 px-4 font-medium text-center flex items-center justify-center gap-2 shadow-inner">
          <span className="bg-white text-[#4AB4D9] text-[10px] uppercase font-black px-2 py-0.5 rounded-full tracking-wider shadow-xs">
            Notice
          </span>

          <span className="truncate text-white font-semibold">
            {announcement}
          </span>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex min-h-20 items-center justify-between gap-2 py-2">

          {/* Logo */}
          <button
            onClick={() => handleNavClick('home')}
            className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3 group text-left focus:outline-none cursor-pointer"
          >
            <div className="w-9 h-9 sm:w-10 sm:h-10 shrink-0 rounded-xl bg-[#4AB4D9] flex items-center justify-center text-white shadow-md group-hover:scale-105 transition-transform duration-200">
              <Utensils className="w-5 h-5 stroke-[2.5]" />
            </div>

            <div className="min-w-0">
              <span className="block text-base sm:text-xl lg:text-2xl font-black tracking-tight text-[#0F172A] leading-tight font-serif">
                <span className="block sm:inline">KUSHWAH</span>{' '}
                <span className="text-[#4AB4D9] font-sans font-extrabold text-[11px] sm:text-sm uppercase whitespace-nowrap">
                  Fast Food
                </span>
              </span>

              <span className="hidden min-[380px]:block text-[10px] sm:text-[11px] font-semibold text-[#64748B] tracking-wide sm:tracking-wider uppercase truncate mt-1">
                {tagline}
              </span>
            </div>
          </button>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-1 lg:space-x-2">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;

              return (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  className={
                    `px-4 py-2 rounded-xl text-sm font-semibold ` +
                    `transition-all duration-150 cursor-pointer ` +
                    (
                      isActive
                        ? 'text-[#4AB4D9] bg-[#EBF7FC] font-bold border-b-2 border-[#4AB4D9]'
                        : 'text-[#475569] hover:text-[#4AB4D9] hover:bg-[#EBF7FC]'
                    )
                  }
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Right Side */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">

            {/* Phone */}
            {phone && (
              <a
                href={`tel:${phone}`}
                className="hidden lg:flex items-center gap-2 text-xs font-bold text-[#1E293B] hover:text-[#4AB4D9] bg-[#EBF7FC] border border-[#E2E8F0] hover:border-[#4AB4D9] px-3.5 py-2.5 rounded-full transition-colors"
              >
                <Phone className="w-3.5 h-3.5 text-[#4AB4D9]" />
                <span>{phone}</span>
              </a>
            )}

            {/* Cart */}
            <button
              onClick={onOpenCart}
              className="relative p-2.5 sm:p-3 bg-[#EBF7FC] hover:bg-[#D0E8F2] text-[#4AB4D9] rounded-full border border-[#E2E8F0] transition-all duration-200 flex items-center justify-center cursor-pointer shrink-0"
              aria-label="Shopping Cart"
            >
              <ShoppingBag className="w-5 h-5 stroke-[2]" />

              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-[#4AB4D9] text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center border-2 border-white shadow-xs">
                  {cartCount}
                </span>
              )}
            </button>

            {/* Mobile Menu */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 sm:p-2.5 rounded-xl text-[#1E293B] hover:text-[#4AB4D9] hover:bg-[#EBF7FC] transition-colors cursor-pointer shrink-0"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <MenuIcon className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-b border-[#E2E8F0] px-4 pt-2 pb-6 space-y-2 shadow-xl animate-in slide-in-from-top-2">

          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => handleNavClick(item.id)}
              className={
                `w-full text-left px-4 py-3 rounded-xl text-base font-bold ` +
                `transition-colors flex items-center justify-between cursor-pointer ` +
                (
                  activeTab === item.id
                    ? 'bg-[#EBF7FC] text-[#4AB4D9]'
                    : 'text-[#1E293B] hover:bg-[#F8FAFC]'
                )
              }
            >
              <span>{item.label}</span>

              {activeTab === item.id && (
                <div className="w-2 h-2 rounded-full bg-[#4AB4D9]" />
              )}
            </button>
          ))}

          {/* Mobile Phone */}
          {phone && (
            <div className="pt-2 border-t border-[#E2E8F0] flex flex-col gap-2">
              <a
                href={`tel:${phone}`}
                className="w-full text-center py-2.5 rounded-xl text-xs font-bold text-[#4AB4D9] bg-[#EBF7FC] border border-[#E2E8F0] flex items-center justify-center gap-2"
              >
                <Phone className="w-3.5 h-3.5 text-[#4AB4D9]" />
                Call Restaurant: {phone}
              </a>
            </div>
          )}
        </div>
      )}
    </header>
  );
};