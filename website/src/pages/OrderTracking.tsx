import React, { useEffect, useState } from 'react';
import {
  Search,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Clock3,
} from 'lucide-react';
import {
  TrackedOrder,
  getOrderFromSupabase,
  getOrdersByBrowserId,
  subscribeToOrder,
} from '../services/orderService';
import { getLastOrderId, saveLastOrderId } from '../services/browserService';
import { OrderStatus } from '../types';

interface OrderTrackingProps {
  initialOrderId?: string;
}

const STATUS_STEPS: OrderStatus[] = [
  'Order Received',
  'Accepted',
  'Preparing',
  'Ready for Pickup',
  'Completed',
];

export const OrderTracking: React.FC<OrderTrackingProps> = ({ initialOrderId }) => {
  const [searchValue, setSearchValue] = useState(initialOrderId || getLastOrderId());
  const [order, setOrder] = useState<TrackedOrder | null>(null);
  const [recentOrders, setRecentOrders] = useState<TrackedOrder[]>([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [error, setError] = useState('');

  const loadHistory = async () => {
    try {
      setHistoryLoading(true);
      const history = await getOrdersByBrowserId();
      setRecentOrders(history);
    } catch (err) {
      console.error(err);
    } finally {
      setHistoryLoading(false);
    }
  };

  const loadOrder = async (value: string) => {
    if (!value.trim()) {
      setOrder(null);
      return;
    }

    setLoading(true);
    setError('');

    try {
      const found = await getOrderFromSupabase(value);
      setOrder(found);

      if (found) {
        saveLastOrderId(found.id);
        setSearchValue(found.orderNumber);
        await loadHistory();
      }
    } catch (err: any) {
      console.error(err);
      setError(err?.message || 'Unable to load order.');
      setOrder(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Track should always open from the top, even if the customer navigates here
    // after scrolling far down another page. Use auto to avoid smooth-scroll
    // racing with the page transition and leaving the heading partially hidden.
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, []);

  useEffect(() => {
    // Always restore the most recent order when Track is opened directly
    // (for example from #track, the header, or browser Back/Forward).
    const orderIdToLoad = initialOrderId || getLastOrderId();

    if (orderIdToLoad) {
      setSearchValue(orderIdToLoad);
      setSearched(true);
      void loadOrder(orderIdToLoad);
    } else {
      setSearched(false);
      void loadHistory();
    }
  }, [initialOrderId]);

  useEffect(() => {
    if (!order?.id) return;

    const unsubscribe = subscribeToOrder(order.id, () => {
      void loadOrder(order.id);
    });

    return unsubscribe;
  }, [order?.id]);

  const handleSearch = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setSearched(true);
    await loadOrder(searchValue);
  };

  const currentStepIdx =
    order && order.status !== 'Cancelled'
      ? Math.max(0, STATUS_STEPS.indexOf(order.status))
      : -1;

  return (
    <div className="site-page site-tracking max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="text-center max-w-xl mx-auto space-y-2">
        <span className="text-xs font-bold text-[#4AB4D9] uppercase tracking-widest block">
          Live Pickup Status
        </span>
        <h1 className="text-3xl font-black text-[#0F172A] font-serif">
          Track Your Order
        </h1>
        <p className="text-xs sm:text-sm text-[#64748B]">
          Your orders are linked to this browser. No OTP or login is required.
        </p>
      </div>

      <form
        onSubmit={handleSearch}
        className="max-w-xl mx-auto bg-white p-2.5 rounded-2xl border border-[#E2E8F0] shadow-sm flex items-center gap-2"
      >
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            placeholder="Order ID or number, e.g. KF-123456"
            className="w-full text-xs sm:text-sm pl-10 pr-4 py-2.5 focus:outline-none bg-[#F8FAFC] rounded-xl"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="px-6 py-2.5 bg-[#4AB4D9] hover:bg-[#3BA2C7] text-white font-bold text-xs rounded-xl shadow-xs transition-all disabled:opacity-60"
        >
          {loading ? 'Checking...' : 'Track'}
        </button>
      </form>

      {error && (
        <div className="max-w-xl mx-auto bg-red-50 border border-red-200 text-red-700 rounded-2xl p-4 text-xs font-bold">
          ⚠️ {error}
        </div>
      )}

      {searched && !loading && !order && !error && (
        <div className="bg-white p-10 rounded-3xl border border-[#E2E8F0] text-center space-y-3 max-w-xl mx-auto">
          <AlertCircle className="w-12 h-12 text-[#4AB4D9] mx-auto" />
          <h3 className="text-lg font-bold text-[#0F172A] font-serif">
            Order Not Found
          </h3>
          <p className="text-xs text-[#64748B]">
            This order does not belong to this browser, or it no longer exists.
          </p>
        </div>
      )}

      {order && (
        <div className="bg-white rounded-3xl border border-[#E2E8F0] shadow-sm overflow-hidden p-6 sm:p-10 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E2E8F0] pb-6">
            <div>
              <div className="flex items-center gap-2 mb-1 flex-wrap">
                <span className="text-2xl font-black text-[#0F172A] font-serif">
                  #{order.orderNumber}
                </span>
                <span
                  className={`text-xs font-extrabold px-3 py-1 rounded-xl uppercase tracking-wider ${
                    order.status === 'Completed'
                      ? 'bg-emerald-100 text-emerald-800'
                      : order.status === 'Cancelled'
                        ? 'bg-red-100 text-red-800'
                        : 'bg-[#EBF7FC] text-[#4AB4D9] border border-[#4AB4D9]/30'
                  }`}
                >
                  {order.status === 'Order Received' ? 'Order Confirmed' : order.status}
                </span>
              </div>
              <p className="text-xs text-[#64748B]">
                {order.customerName} • {order.phone}
              </p>
            </div>
            <div className="text-right">
              <span className="text-xs text-[#64748B] block font-bold uppercase">
                Pay at Counter
              </span>
              <span className="text-2xl font-bold text-[#4AB4D9]">₹{order.total}</span>
            </div>
          </div>

          {order.status === 'Cancelled' ? (
            <div className="bg-red-50 border border-red-200 p-4 rounded-2xl text-red-800 text-xs font-bold text-center">
              This order was cancelled by the restaurant.
            </div>
          ) : (
            <div className="space-y-6">
              <h3 className="text-xs font-bold text-[#64748B] uppercase tracking-widest text-center">
                Preparation Progress
              </h3>
              <div className="relative">
                <div className="absolute top-5 left-4 right-4 h-1 bg-[#E2E8F0] hidden sm:block" />
                <div
                  className="absolute top-5 left-4 h-1 bg-[#4AB4D9] transition-all duration-500 hidden sm:block"
                  style={{
                    width: `${currentStepIdx < 0 ? 0 : (currentStepIdx / (STATUS_STEPS.length - 1)) * 100}%`,
                  }}
                />
                <div className="grid grid-cols-1 sm:grid-cols-5 gap-4 relative z-10">
                  {STATUS_STEPS.map((step, idx) => {
                    const passed = idx <= currentStepIdx;
                    const current = idx === currentStepIdx;
                    return (
                      <div
                        key={step}
                        className={`flex sm:flex-col items-center gap-3 sm:gap-2 text-left sm:text-center p-3 sm:p-0 rounded-xl ${
                          current ? 'bg-[#EBF7FC] sm:bg-transparent border sm:border-0 border-[#CBD5E1]' : ''
                        }`}
                      >
                        <div
                          className={`w-10 h-10 rounded-full flex items-center justify-center font-black text-xs border-2 shrink-0 ${
                            passed
                              ? 'bg-[#4AB4D9] text-white border-[#4AB4D9]'
                              : 'bg-white text-[#64748B] border-[#E2E8F0]'
                          }`}
                        >
                          {passed ? <CheckCircle2 className="w-5 h-5" /> : idx + 1}
                        </div>
                        <div>
                          <span
                            className={`text-xs font-bold block ${
                              passed ? 'text-[#0F172A]' : 'text-[#64748B]'
                            }`}
                          >
                            {step === 'Order Received' ? 'Order Confirmed' : step}
                          </span>
                          {current && (
                            <span className="text-[10px] text-[#4AB4D9] font-bold block">
                              Current Phase
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          <div className="bg-[#F8FAFC] p-6 rounded-2xl border border-[#E2E8F0] space-y-3">
            <h4 className="text-xs font-bold text-[#0F172A] uppercase tracking-wider">
              Ordered Food Items
            </h4>
            {order.items.map((item, index) => (
              <div
                key={`${item.food.id}-${index}`}
                className="flex justify-between items-center text-xs py-2 border-b border-[#E2E8F0] last:border-0"
              >
                <div>
                  <span className="font-bold text-[#0F172A]">
                    {item.quantity}× {item.food.name}
                  </span>
                  {item.customNotes && (
                    <span className="text-[10px] text-[#64748B] block">
                      {item.customNotes}
                    </span>
                  )}
                </div>
                <span className="font-bold text-[#0F172A]">
                  ₹{item.food.price * item.quantity}
                </span>
              </div>
            ))}
            <div className="flex justify-between pt-2 font-black text-sm">
              <span>Total</span>
              <span className="text-[#4AB4D9]">₹{order.total}</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-4 text-xs text-[#64748B]">
            <span className="inline-flex items-center gap-1.5">
              <Clock3 className="w-4 h-4" />
              {order.pickupTime || 'Pickup time not specified'}
            </span>
            <button
              type="button"
              onClick={() => void loadOrder(order.id)}
              className="inline-flex items-center gap-1.5 font-bold text-[#4AB4D9]"
            >
              <RefreshCw className="w-4 h-4" />
              Refresh
            </button>
          </div>
        </div>
      )}

      <section className="max-w-xl mx-auto space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-black text-[#0F172A] font-serif">Your Order History</h2>
          <button
            type="button"
            onClick={() => void loadHistory()}
            className="text-xs font-bold text-[#4AB4D9]"
          >
            Refresh
          </button>
        </div>

        {historyLoading ? (
          <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 text-center text-xs text-[#64748B]">
            Loading order history...
          </div>
        ) : recentOrders.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 text-center text-xs text-[#64748B]">
            No orders on this browser yet.
          </div>
        ) : (
          <div className="space-y-2">
            {recentOrders.slice(0, 10).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSearchValue(item.orderNumber);
                  setSearched(true);
                  void loadOrder(item.id);
                }}
                className="w-full bg-white rounded-2xl border border-[#E2E8F0] p-4 flex items-center justify-between text-left hover:border-[#4AB4D9] transition-colors"
              >
                <div>
                  <span className="font-black text-sm text-[#0F172A]">#{item.orderNumber}</span>
                  <span className="block text-[10px] text-[#64748B] mt-1">
                    {new Date(item.createdAt).toLocaleString()}
                  </span>
                </div>
                <span className="text-xs font-bold text-[#4AB4D9]">{item.status === 'Order Received' ? 'Order Confirmed' : item.status}</span>
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
