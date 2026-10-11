import React, { useCallback, useEffect, useState } from 'react';
import {
  ShieldCheck,
  Copy,
  Check,
  Store,
  Clock3,
  RefreshCw,
  PackageCheck,
  ArrowUpRight,
} from 'lucide-react';

import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { FoodDetailModal } from './components/FoodDetailModal';

import { Home } from './pages/Home';
import { Menu } from './pages/Menu';
import { FoodDetail } from './pages/FoodDetail';
import { Cart } from './pages/Cart';
import { Checkout } from './pages/Checkout';
import { OrderTracking } from './pages/OrderTracking';
import { About } from './pages/About';
import { Contact } from './pages/Contact';

import { FoodItem, Order } from './types';
import { addToCart } from './services/storage';
import { getOrdersByBrowserId, subscribeToOrder, TrackedOrder } from './services/orderService';

import {
  getBrowserId,
  getCustomerProfile,
  saveCustomerProfile,
  saveLastOrderId,
} from './services/browserService';

import { supabase } from './services/supabase';

export default function App() {
  const validTabs = ['home', 'menu', 'detail', 'cart', 'checkout', 'track', 'about', 'contact'];
  const getTabFromHash = () => {
    const hashTab = window.location.hash.replace(/^#\/?/, '').split(/[?&/]/)[0].toLowerCase();
    return validTabs.includes(hashTab) ? hashTab : 'home';
  };

  const [activeTab, setActiveTab] = useState(getTabFromHash);

  // Keep page navigation shareable and make browser Back/Forward work.
  const navigateToTab = (tab: string) => {
    const safeTab = validTabs.includes(tab) ? tab : 'home';
    setActiveTab(safeTab);

    if (window.location.hash !== `#${safeTab}`) {
      window.history.pushState({ page: safeTab }, '', `#${safeTab}`);
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Reset scroll after each route has rendered, including direct #cart/#track URLs.
  // CSS uses instant scrolling so page transitions cannot leave content partially clipped.
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [activeTab]);

  useEffect(() => {
    const syncTabFromUrl = () => setActiveTab(getTabFromHash());
    window.addEventListener('popstate', syncTabFromUrl);
    window.addEventListener('hashchange', syncTabFromUrl);
    return () => {
      window.removeEventListener('popstate', syncTabFromUrl);
      window.removeEventListener('hashchange', syncTabFromUrl);
    };
  }, []);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [modalItem, setModalItem] = useState<FoodItem | null>(null);
  const [detailItemId, setDetailItemId] = useState<string | undefined>();
  const [trackedOrderId, setTrackedOrderId] = useState<string | undefined>();
  const [activeOrder, setActiveOrder] = useState<TrackedOrder | null>(null);
  const [completionToast, setCompletionToast] = useState<string | null>(null);
  const [browserId, setBrowserId] = useState('');
  const [profile, setProfile] = useState(getCustomerProfile());
  const [copied, setCopied] = useState(false);

  // null = still checking Supabase
  const [isStoreOpen, setIsStoreOpen] = useState<boolean | null>(null);
  const [statusError, setStatusError] = useState(false);

  useEffect(() => {
    setBrowserId(getBrowserId());
  }, []);


  // Keep a floating order shortcut visible while this browser has an active order.
  // Completed and cancelled orders are excluded; the latest active order is shown.
  const refreshActiveOrder = useCallback(async () => {
    if (!browserId) return;

    try {
      const orders = await getOrdersByBrowserId();
      const active = orders.find(
        (order) => order.status !== 'Completed' && order.status !== 'Cancelled'
      ) ?? null;

      setActiveOrder(active);
      if (active) {
        saveLastOrderId(active.id);
      }
    } catch (error) {
      console.error('Unable to refresh active order:', error);
    }
  }, [browserId]);

  useEffect(() => {
    if (!browserId) return;

    void refreshActiveOrder();
    const interval = window.setInterval(() => {
      void refreshActiveOrder();
    }, 10000);

    return () => window.clearInterval(interval);
  }, [browserId, refreshActiveOrder]);

  // Realtime status updates remove the shortcut as soon as an order is completed.
  useEffect(() => {
    if (!activeOrder?.id) return;

    return subscribeToOrder(activeOrder.id, (updatedOrder) => {
      if (updatedOrder.status === 'Completed') {
        setCompletionToast(`Order #${updatedOrder.orderNumber} is completed. Thank you!`);
        window.setTimeout(() => setCompletionToast(null), 4500);
        void refreshActiveOrder();
      } else if (updatedOrder.status === 'Cancelled') {
        void refreshActiveOrder();
      } else {
        setActiveOrder(updatedOrder);
      }
    });
  }, [activeOrder?.id, refreshActiveOrder]);

  /*
   * Check restaurant OPEN/CLOSED status.
   *
   * Supabase table:
   * restaurant_settings
   *
   * Column:
   * is_open
   */
  const checkRestaurantStatus = async () => {
    try {
      const { data, error } = await supabase
        .from('restaurant_settings')
        .select('is_open')
        .limit(1)
        .single();

      if (error) {
        console.error('Failed to load restaurant status:', error);
        setStatusError(true);

        // Keep the current status if we already have one.
        // On the very first load, fail safely by allowing the site.
        setIsStoreOpen((current) => current ?? true);

        return;
      }

      setStatusError(false);
      setIsStoreOpen(Boolean(data?.is_open));
    } catch (error) {
      console.error('Restaurant status check failed:', error);

      setStatusError(true);

      setIsStoreOpen((current) => current ?? true);
    }
  };

  /*
   * Initial status check + automatic polling.
   *
   * This means:
   * Admin OFF -> website detects it
   * Admin ON  -> website detects it
   */
  useEffect(() => {
    checkRestaurantStatus();

    const interval = window.setInterval(() => {
      checkRestaurantStatus();
    }, 10000);

    return () => {
      window.clearInterval(interval);
    };
  }, []);

  const handleOpenDetails = (item: FoodItem) => {
    setModalItem(item);
    setDetailItemId(item.id);
  };

  const handleOrderPlaced = (order: Order) => {
    saveCustomerProfile({
      name: order.customerName,
      phone: order.phone,
    });

    setProfile({
      name: order.customerName,
      phone: order.phone,
    });

    saveLastOrderId(order.id);
    setTrackedOrderId(order.id);
    navigateToTab('track');

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  const handleOpenCart = () => {
    navigateToTab('cart');

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  const copyBrowserId = async () => {
    if (!browserId) return;

    try {
      await navigator.clipboard.writeText(browserId);

      setCopied(true);

      setTimeout(() => {
        setCopied(false);
      }, 1200);
    } catch {
      // Clipboard can be unavailable on non-secure/local contexts.
    }
  };

  /*
   * First wait until both:
   * 1. Browser ID is ready
   * 2. Restaurant status is known
   */
  if (!browserId || isStoreOpen === null) {
    return (
      <div className="loading-experience min-h-screen flex items-center justify-center px-6 app-shell">
        <div className="loading-content text-center px-5">
          <div className="loading-mark mb-8">
            <Store className="w-9 h-9" strokeWidth={1.8} />
          </div>

          <p className="text-[10px] sm:text-xs font-extrabold uppercase tracking-[.28em] text-[#1689B5] mb-3">
            KFF · Fresh food experience
          </p>

          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-[var(--app-fg)]">
            Getting things ready<span className="text-[#4AB4D9]">.</span>
          </h1>

          <p className="text-sm text-[#64748B] mt-3 mb-7">
            Checking restaurant availability
          </p>

          <div className="loading-progress" aria-label="Loading">
            <span />
          </div>

          <div className="loading-dots mt-5" aria-hidden="true">
            <span /><span /><span />
          </div>
        </div>
      </div>
    );
  }

  /*
   * ============================================================
   * RESTAURANT CLOSED / OFFLINE SCREEN
   * ============================================================
   *
   * When admin changes Kitchen Ordering Status to OFF,
   * this becomes the ONLY visible website content.
   */
  if (!isStoreOpen) {
    return (
      <div className="min-h-screen closed-screen text-white flex items-center justify-center px-5 py-10 overflow-hidden relative">
        {/* Background decoration */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-32 -left-32 w-80 h-80 rounded-full bg-[#4AB4D9]/10 blur-3xl" />
          <div className="absolute -bottom-32 -right-32 w-96 h-96 rounded-full bg-[#4AB4D9]/10 blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full border border-white/[0.03]" />
        </div>

        <div className="relative w-full max-w-xl">
          <div className="bg-white/[0.06] backdrop-blur-xl border border-white/10 rounded-[32px] p-7 sm:p-10 shadow-2xl text-center">
            {/* Icon */}
            <div className="mx-auto mb-7 w-24 h-24 rounded-full bg-[#4AB4D9]/10 border border-[#4AB4D9]/20 flex items-center justify-center">
              <div className="w-16 h-16 rounded-full bg-[#4AB4D9]/10 flex items-center justify-center">
                <Store className="w-8 h-8 text-[#4AB4D9]" />
              </div>
            </div>

            {/* Status badge */}
            <div className="inline-flex items-center gap-2 rounded-full bg-white/[0.07] border border-white/10 px-4 py-2 mb-5">
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />

              <span className="text-xs font-semibold tracking-wide text-white/70 uppercase">
                Temporarily unavailable
              </span>
            </div>

            {/* Heading */}
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight">
              Restaurant Not Receiving Orders
            </h1>

            {/* Description */}
            <p className="mt-5 text-sm sm:text-base leading-7 text-white/60 max-w-md mx-auto">
              We're temporarily not accepting orders right now.
              Please check back later.
            </p>

            {/* Divider */}
            <div className="my-8 h-px bg-white/10" />

            {/* Opening information */}
            <div className="flex items-center justify-center gap-3 text-white/60">
              <Clock3 className="w-5 h-5 text-[#4AB4D9]" />

              <span className="text-sm">
                We'll be back soon
              </span>
            </div>

            {/* Refresh button */}
            <button
              type="button"
              onClick={checkRestaurantStatus}
              className="mt-8 inline-flex items-center justify-center gap-2 rounded-xl bg-[#4AB4D9] hover:bg-[#3FA6C9] active:scale-[0.98] transition-all px-5 py-3 text-sm font-bold text-white shadow-lg shadow-[#4AB4D9]/20"
            >
              <RefreshCw className="w-4 h-4" />
              Check Again
            </button>

            {statusError && (
              <p className="mt-4 text-xs text-white/40">
                Unable to refresh restaurant status right now.
              </p>
            )}

            {/* Brand */}
            <div className="mt-9 pt-6 border-t border-white/10">
              <p className="text-xs font-semibold text-white/40 tracking-wide">
                KUSHWAH FAST FOOD
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /*
   * ============================================================
   * NORMAL WEBSITE
   * ============================================================
   */
  return (
    <div className="min-h-screen bg-[var(--app-bg)] text-[var(--app-fg)] flex flex-col font-sans app-shell">
      <Header
        activeTab={activeTab}
        setActiveTab={navigateToTab}
        onOpenCart={handleOpenCart}
      />

      <main key={activeTab} className="flex-1 page-transition">
        {activeTab === 'home' && (
          <Home
            setActiveTab={navigateToTab}
            setSelectedCategory={setSelectedCategory}
            onOpenDetails={handleOpenDetails}
          />
        )}

        {activeTab === 'menu' && (
          <Menu
            selectedCategory={selectedCategory}
            setSelectedCategory={setSelectedCategory}
            onOpenDetails={handleOpenDetails}
            onOpenCart={handleOpenCart}
            setActiveTab={navigateToTab}
          />
        )}

        {activeTab === 'detail' && (
          <FoodDetail
            itemId={detailItemId}
            foodItem={modalItem}
            onBack={() => navigateToTab('menu')}
            onOpenCart={handleOpenCart}
          />
        )}

        {activeTab === 'cart' && (
          <Cart setActiveTab={navigateToTab} />
        )}

        {activeTab === 'checkout' && (
          <Checkout
            setActiveTab={navigateToTab}
            onOrderPlaced={handleOrderPlaced}
          />
        )}

        {activeTab === 'track' && (
          <OrderTracking initialOrderId={trackedOrderId} />
        )}

        {activeTab === 'about' && (
          <About setActiveTab={navigateToTab} />
        )}

        {activeTab === 'contact' && <Contact />}
      </main>

      <Footer setActiveTab={navigateToTab} />

      {activeOrder && (
        <button
          type="button"
          onClick={() => {
            setTrackedOrderId(activeOrder.id);
            saveLastOrderId(activeOrder.id);
            navigateToTab('track');
          }}
          aria-label={`Track order ${activeOrder.orderNumber}, status ${activeOrder.status}`}
          className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-sm flex items-center gap-3 rounded-2xl border border-white/20 bg-[#0F172A] px-4 py-3.5 text-left text-white shadow-[0_14px_40px_rgba(15,23,42,0.32)] transition-all hover:-translate-y-1 hover:bg-[#17243A] active:scale-[0.98]"
        >
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#4AB4D9]/15 text-[#4AB4D9]">
            <PackageCheck className="h-5 w-5" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[10px] font-extrabold uppercase tracking-[.16em] text-[#8BD8F0]">
              Order in progress · #{activeOrder.orderNumber}
            </span>
            <span className="mt-1 block truncate text-sm font-black">
              {activeOrder.status === 'Order Received' ? 'Order Confirmed' : activeOrder.status}
            </span>
          </span>
          <ArrowUpRight className="h-5 w-5 shrink-0 text-white/70" />
        </button>
      )}

      {completionToast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[60] w-[calc(100%-2rem)] max-w-sm animate-in slide-in-from-bottom-3 fade-in duration-300"
        >
          <div className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-white px-4 py-3.5 text-[#0F172A] shadow-[0_12px_35px_rgba(15,23,42,0.2)]">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
              <Check className="h-5 w-5" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-black">Order Completed!</span>
              <span className="mt-0.5 block text-xs text-[#64748B]">{completionToast}</span>
            </span>
            <button type="button" onClick={() => setCompletionToast(null)} aria-label="Dismiss notification" className="rounded-lg px-2 py-1 text-lg text-[#64748B] hover:bg-slate-100">×</button>
          </div>
        </div>
      )}

      <FoodDetailModal
        item={modalItem}
        onClose={() => {
          setModalItem(null);
          setDetailItemId(undefined);
        }}
        onAddToCart={(item, qty, notes) =>
          addToCart(item, qty, notes)
        }
      />

      {/* Browser-ID status: no login, OTP or Firebase Auth. */}
      <div className="fixed bottom-3 right-3 z-30 hidden md:block">
        <button
          type="button"
          onClick={copyBrowserId}
          title="Your browser ID"
          className="bg-white/95 backdrop-blur border border-[#E2E8F0] shadow-sm rounded-xl px-3 py-2 text-[10px] text-[#64748B] flex items-center gap-2"
        >
          <ShieldCheck className="w-3.5 h-3.5 text-[#4AB4D9]" />

          <span>
            {profile?.name
              ? `Hi, ${profile.name}`
              : 'Browser ID active'}
          </span>

          {copied ? (
            <Check className="w-3.5 h-3.5 text-emerald-600" />
          ) : (
            <Copy className="w-3.5 h-3.5" />
          )}
        </button>
      </div>
    </div>
  );
}