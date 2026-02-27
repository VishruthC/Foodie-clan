import React, { useState, useEffect } from 'react';
import { User, MenuItem, CartItem, Order } from '../types';
import { getMenu } from '../services/menuService';
import { placeOrder, subscribeToOrder, subscribeToStudentOrders } from '../services/orderService';
import { MenuItemCard } from '../components/MenuItemCard';
import { Button } from '../components/ui/Button';
import {
  ShoppingBag,
  Home,
  User as UserIcon,
  Search,
  ChevronLeft,
  CreditCard,
  Smartphone,
  CheckCircle,
  Loader2,
  Clock,
  ChefHat,
  Bell,
  LogOut,
} from 'lucide-react';
import toast from 'react-hot-toast';
import clsx from 'clsx';
import { motion, AnimatePresence } from 'framer-motion';

interface StudentDashboardProps {
  user: User;
  onLogout: () => void;
}

type Tab = 'home' | 'cart' | 'orders' | 'profile' | 'payment' | 'success';

export const StudentDashboard: React.FC<StudentDashboardProps> = ({ user, onLogout }) => {
  const [activeTab, setActiveTab] = useState<Tab>('home');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [lastOrderId, setLastOrderId] = useState<string | null>(null);
  const [activeOrder, setActiveOrder] = useState<Order | null>(null);
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);

  // Menu State
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [isLoadingMenu, setIsLoadingMenu] = useState(true);

  // --- NAVIGATION LOGIC ---

  const navigate = (tab: Tab, _category: string | null = null, replace: boolean = false) => {
    if (replace) {
      window.history.replaceState(null, '', `#${tab}`);
      setActiveTab(tab);
    } else {
      window.location.hash = tab;
    }
  };

  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '');
      if (!hash) {
        setActiveTab('home');
        return;
      }
      const [tabPart] = hash.split('/');
      const validTabs = ['home', 'cart', 'orders', 'profile', 'payment', 'success'];
      if (validTabs.includes(tabPart)) {
        setActiveTab(tabPart as Tab);
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    if (!window.location.hash || window.location.hash === '#') {
      window.history.replaceState(null, '', '#home');
    }
    handleHashChange();
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Subscribe to the active order for live status
  useEffect(() => {
    if (!lastOrderId) return;
    const unsub = subscribeToOrder(lastOrderId, (order) => {
      // Stop tracking once completed
      if (order.status === 'COMPLETED') {
        setActiveOrder(null);
      } else {
        setActiveOrder(order);
      }
    });
    return () => unsub();
  }, [lastOrderId]);

  // --- END NAVIGATION LOGIC ---

  useEffect(() => {
    const loadMenu = async () => {
      setIsLoadingMenu(true);
      const items = await getMenu();
      setMenuItems(items);
      setIsLoadingMenu(false);
    };
    loadMenu();
  }, []);

  const addToCart = (item: MenuItem) => {
    if (cart.length > 0 && cart[0].category !== item.category) {
      toast.error(`Clear cart to order from ${item.category}`);
      return;
    }
    setCart(prev => {
      const existing = prev.find(i => i.id === item.id);
      if (existing) return prev.map(i => i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i);
      return [...prev, { ...item, quantity: 1 }];
    });
    if (!cart.find(c => c.id === item.id)) toast.success(`${item.name} added!`);
  };

  const removeFromCart = (item: MenuItem) => {
    setCart(prev => {
      const existing = prev.find(i => i.id === item.id);
      if (existing && existing.quantity > 1) return prev.map(i => i.id === item.id ? { ...i, quantity: i.quantity - 1 } : i);
      return prev.filter(i => i.id !== item.id);
    });
  };

  const handlePaymentSuccess = async (paymentMethod: 'UPI' | 'CARD') => {
    setIsPlacingOrder(true);
    try {
      const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
      const orderId = await placeOrder(user.name, user.id, cart, total, paymentMethod);
      setLastOrderId(orderId);
      setCart([]);
      navigate('success', null, true);
    } catch (error: any) {
      toast.error("Order failed");
    } finally {
      setIsPlacingOrder(false);
    }
  };

  const cartTotal = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const cartTotalItems = cart.reduce((acc, item) => acc + item.quantity, 0);
  const showBottomNav = activeTab === 'home' || activeTab === 'profile';
  const showCartFAB = cart.length > 0 && showBottomNav;

  if (isLoadingMenu) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="animate-spin" /></div>;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col">
      <main className={clsx('flex-grow overflow-y-auto', showBottomNav ? 'pb-28' : 'pb-[env(safe-area-inset-bottom)]')}>
        <div className="max-w-md mx-auto min-h-full">
          <AnimatePresence mode="wait">
            {activeTab === 'home' && (
              <MenuView user={user} menuItems={menuItems} onAdd={addToCart} onRemove={removeFromCart} cart={cart} />
            )}
            {activeTab === 'cart' && (
              <OrdersView cart={cart} activeOrder={activeOrder} onAdd={addToCart} onRemove={removeFromCart} onClearCart={() => setCart([])} onCheckout={() => navigate('payment')} onBack={() => navigate('home')} />
            )}
            {activeTab === 'orders' && (
              <OrdersView cart={cart} activeOrder={activeOrder} onAdd={addToCart} onRemove={removeFromCart} onClearCart={() => setCart([])} onCheckout={() => navigate('payment')} onBack={() => navigate('home')} />
            )}
            {activeTab === 'payment' && (
              <PaymentView cart={cart} onBack={() => window.history.back()} onSuccess={(method: 'UPI' | 'CARD') => handlePaymentSuccess(method)} isPlacingOrder={isPlacingOrder} />
            )}
            {activeTab === 'success' && (
              <OrderSuccessView orderId={lastOrderId!} onViewOrders={() => navigate('orders')} />
            )}
            {activeTab === 'profile' && <ProfileView user={user} onLogout={onLogout} />}
          </AnimatePresence>
        </div>
      </main>

      {/* Floating cart button */}
      <AnimatePresence>
        {showCartFAB && (
          <motion.button
            key="cart-fab"
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 28 }}
            onClick={() => navigate('cart')}
            className="fixed left-4 right-4 max-w-md mx-auto z-40 flex items-center bg-gray-900 dark:bg-gray-950 rounded-2xl px-4 py-3 shadow-2xl"
            style={{ bottom: 'calc(env(safe-area-inset-bottom) + 72px)' }}
          >
            <div className="w-7 h-7 rounded-full bg-orange-500 flex items-center justify-center text-white text-xs font-bold mr-3 flex-shrink-0">
              {cartTotalItems}
            </div>
            <span className="flex-1 text-white font-semibold text-sm text-left">View Cart</span>
            <span className="text-white font-bold text-sm">₹{cartTotal}</span>
          </motion.button>
        )}
      </AnimatePresence>

      {showBottomNav && (
        <nav className="fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-800 border-t z-50" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
          <div className="grid grid-cols-2 h-16 max-w-md mx-auto">
            <NavButton active={activeTab === 'home'} onClick={() => navigate('home')} icon={<Home size={24} />} label="Home" />
            <NavButton active={activeTab === 'profile'} onClick={() => navigate('profile')} icon={<UserIcon size={24} />} label="Profile" />
          </div>
        </nav>
      )}
    </div>
  );
};

// --- Sub Components ---

const NavButton = ({ active, onClick, icon, label, badge }: any) => (
  <button onClick={onClick} className="flex flex-col items-center justify-center relative">
    <div className={clsx(active ? "text-orange-500" : "text-gray-400")}>
      {icon}{badge > 0 && <span className="absolute top-2 right-4 bg-red-500 text-white text-[10px] rounded-full px-1">{badge}</span>}
    </div>
    <span className={clsx("text-[10px]", active ? "text-orange-500" : "text-gray-400")}>{label}</span>
  </button>
);

const FILTERS = ['All', 'Dose', 'Chinese', 'Tiffin'] as const;
type Filter = typeof FILTERS[number];

const MenuView = ({ user, menuItems, onAdd, onRemove, cart }: any) => {
  const [search, setSearch] = React.useState('');
  const [filter, setFilter] = React.useState<Filter>('All');

  const filtered = menuItems.filter((item: any) => {
    const matchesFilter = filter === 'All' || item.category === filter;
    const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col min-h-full">

      {/* Header */}
      <div className="px-5 pt-12 pb-4">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest">Campus Hub</h2>
            <h1 className="text-3xl font-bold">Food Court</h1>
          </div>
          <div className="w-10 h-10 rounded-full bg-emerald-700 flex items-center justify-center text-white font-bold text-lg">
            {user.name.charAt(0)}
          </div>
        </div>

        {/* Search bar */}
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search menu items…"
            className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 dark:text-white placeholder-gray-400"
          />
        </div>

        {/* Filter chips */}
        <div className="flex gap-2 mt-3 overflow-x-auto pb-1">
          {FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={clsx(
                'flex-shrink-0 px-4 py-1.5 rounded-full text-sm font-semibold transition-all',
                filter === f
                  ? 'bg-orange-500 text-white shadow-sm'
                  : 'bg-white dark:bg-gray-800 text-gray-500 dark:text-gray-400 border border-gray-200 dark:border-gray-600'
              )}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Item list */}
      <div className="px-5 pb-6 grid gap-2">
        {filtered.length === 0 ? (
          <p className="text-center text-gray-400 mt-16">No items found</p>
        ) : (
          filtered.map((item: any) => (
            <MenuItemCard
              key={item.id}
              item={item}
              onAdd={onAdd}
              onRemove={onRemove}
              quantity={cart.find((c: any) => c.id === item.id)?.quantity || 0}
            />
          ))
        )}
      </div>
    </motion.div>
  );
};

const OrdersView = ({ cart, activeOrder, onAdd, onRemove, onClearCart, onCheckout, onBack }: any) => (
  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col min-h-full">

    {/* Header */}
    <div className="flex items-center gap-3 px-5 pt-12 pb-4">
      <button
        onClick={onBack}
        className="w-9 h-9 flex items-center justify-center bg-white dark:bg-gray-800 rounded-full shadow-sm border border-gray-100 dark:border-gray-700"
      >
        <ChevronLeft size={18} />
      </button>
      <h1 className="text-xl font-bold">Your Cart</h1>
    </div>

    <div className="px-5 flex flex-col gap-6 pb-6">

      {/* Live Order Status Card */}
      {activeOrder && (
        <motion.div
          key={activeOrder.status}
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className={clsx(
            'rounded-2xl p-5 border-2',
            activeOrder.status === 'READY'
              ? 'bg-green-50 border-green-400 dark:bg-green-950/40 dark:border-green-600'
              : 'bg-amber-50 border-amber-300 dark:bg-amber-950/40 dark:border-amber-500'
          )}
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              {activeOrder.status === 'READY' ? (
                <Bell size={18} className="text-green-600 animate-bounce" />
              ) : (
                <ChefHat size={18} className="text-amber-600" />
              )}
              <span className={clsx(
                'font-bold text-sm',
                activeOrder.status === 'READY' ? 'text-green-700 dark:text-green-400' : 'text-amber-700 dark:text-amber-400'
              )}>
                {activeOrder.status === 'READY' ? '🎉 Ready for Pickup!' : '👨‍🍳 Being Prepared…'}
              </span>
            </div>
            <span className="text-xs text-gray-400">#{activeOrder.id.slice(-6).toUpperCase()}</span>
          </div>
          <div className="space-y-1">
            {activeOrder.items.map((item: any, idx: number) => (
              <div key={idx} className="flex justify-between text-sm text-gray-600 dark:text-gray-300">
                <span><span className="font-semibold">{item.quantity}×</span> {item.name}</span>
                <span>₹{item.price * item.quantity}</span>
              </div>
            ))}
          </div>
          <div className={clsx(
            'mt-3 pt-3 border-t flex justify-between items-center',
            activeOrder.status === 'READY' ? 'border-green-200 dark:border-green-700' : 'border-amber-200 dark:border-amber-700'
          )}>
            <span className="text-xs text-gray-500">Total</span>
            <span className="font-bold text-gray-800 dark:text-white">₹{activeOrder.total}</span>
          </div>
        </motion.div>
      )}

      {/* Cart */}
      <div>
        <h1 className="text-2xl font-bold mb-4">Your Cart</h1>
        {cart.length === 0 ? (
          <p className="text-center text-gray-400 mt-10">Cart is empty</p>
        ) : (
          <div className="space-y-4">
            {cart.map((item: any) => (
              <div key={item.id} className="flex justify-between items-center py-4 border-b">
                <div>
                  <h4 className="font-bold">{item.name}</h4>
                  <div className="flex items-center gap-3 mt-1">
                    <button onClick={() => onRemove(item)} className="w-6 h-6 bg-gray-100 dark:bg-gray-700 rounded">-</button>
                    <span>{item.quantity}</span>
                    <button onClick={() => onAdd(item)} className="w-6 h-6 bg-gray-100 dark:bg-gray-700 rounded">+</button>
                  </div>
                </div>
                <span className="font-bold">₹{item.price * item.quantity}</span>
              </div>
            ))}
            <div className="pt-4">
              <Button fullWidth onClick={onCheckout}>Checkout (₹{cart.reduce((s: any, i: any) => s + i.price * i.quantity, 0)})</Button>
              <Button variant="outline" fullWidth onClick={onClearCart} className="mt-2">Clear Cart</Button>
            </div>
          </div>
        )}
      </div>
    </div>
  </motion.div>
);

const PaymentView = ({ cart, onBack, onSuccess, isPlacingOrder }: any) => {
  const [method, setMethod] = React.useState<'UPI' | 'CARD'>('UPI');
  const [upiId, setUpiId] = React.useState('');
  const total = cart.reduce((s: any, i: any) => s + i.price * i.quantity, 0);

  const paymentMethods = [
    {
      id: 'UPI' as const,
      label: 'UPI',
      sub: 'GPay, PhonePe, Paytm & more',
      icon: <Smartphone size={22} />,
      gradient: 'from-violet-500 to-purple-600',
    },
    {
      id: 'CARD' as const,
      label: 'Card',
      sub: 'Debit or Credit card',
      icon: <CreditCard size={22} />,
      gradient: 'from-blue-500 to-cyan-500',
    },
  ];

  return (
    <motion.div
      initial={{ x: 20, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      className="flex flex-col min-h-full bg-gray-50 dark:bg-gray-900"
    >
      {/* Header */}
      <div className="flex items-center gap-4 px-5 pt-12 pb-4">
        <button
          onClick={onBack}
          className="w-10 h-10 flex items-center justify-center bg-white dark:bg-gray-800 rounded-full shadow-sm"
        >
          <ChevronLeft size={20} />
        </button>
        <h1 className="text-2xl font-bold">Checkout</h1>
      </div>

      <div className="flex-1 overflow-y-auto px-5 space-y-5 pb-32">

        {/* Order Summary */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm overflow-hidden">
          <div className="px-5 pt-4 pb-2">
            <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Order Summary</h2>
          </div>
          <div className="divide-y divide-gray-100 dark:divide-gray-700">
            {cart.map((item: any) => (
              <div key={item.id} className="flex justify-between items-center px-5 py-3">
                <div>
                  <p className="font-semibold text-gray-900 dark:text-white text-sm">{item.name}</p>
                  <p className="text-xs text-gray-400">Qty {item.quantity} × ₹{item.price}</p>
                </div>
                <span className="font-bold text-gray-800 dark:text-gray-100">₹{item.price * item.quantity}</span>
              </div>
            ))}
          </div>
          <div className="flex justify-between items-center px-5 py-4 bg-orange-50 dark:bg-orange-950/30">
            <span className="font-bold text-gray-700 dark:text-gray-200">Total</span>
            <span className="text-xl font-extrabold text-orange-500">₹{total}</span>
          </div>
        </div>

        {/* Payment Method */}
        <div>
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">Payment Method</h2>
          <div className="grid grid-cols-2 gap-3">
            {paymentMethods.map((pm) => {
              const isActive = method === pm.id;
              return (
                <button
                  key={pm.id}
                  onClick={() => setMethod(pm.id)}
                  className={clsx(
                    'relative flex flex-col items-start gap-1 p-4 rounded-2xl border-2 transition-all text-left',
                    isActive
                      ? 'border-orange-500 bg-orange-50 dark:bg-orange-950/30'
                      : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800'
                  )}
                >
                  <div
                    className={clsx(
                      'w-9 h-9 rounded-xl flex items-center justify-center text-white bg-gradient-to-br',
                      pm.gradient
                    )}
                  >
                    {pm.icon}
                  </div>
                  <span className={clsx('font-bold text-sm mt-1', isActive ? 'text-orange-600' : 'text-gray-800 dark:text-gray-100')}>
                    {pm.label}
                  </span>
                  <span className="text-[11px] text-gray-400 leading-tight">{pm.sub}</span>
                  {isActive && (
                    <div className="absolute top-3 right-3 w-4 h-4 rounded-full bg-orange-500 flex items-center justify-center">
                      <div className="w-1.5 h-1.5 rounded-full bg-white" />
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* UPI Input */}
        {method === 'UPI' && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm p-5"
          >
            <label className="block text-sm font-semibold text-gray-600 dark:text-gray-300 mb-2">UPI ID</label>
            <input
              type="text"
              value={upiId}
              onChange={(e) => setUpiId(e.target.value)}
              placeholder="yourname@upi"
              className="w-full border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 dark:text-white placeholder-gray-400"
            />
            <p className="text-[11px] text-gray-400 mt-2">Enter your UPI ID to complete payment at the counter.</p>
          </motion.div>
        )}

        {/* Card Info */}
        {method === 'CARD' && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm p-5 space-y-3"
          >
            <label className="block text-sm font-semibold text-gray-600 dark:text-gray-300">Card Number</label>
            <input
              type="text"
              placeholder="•••• •••• •••• ••••"
              maxLength={19}
              className="w-full border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 dark:text-white placeholder-gray-400"
            />
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-semibold text-gray-600 dark:text-gray-300 mb-1">Expiry</label>
                <input
                  type="text"
                  placeholder="MM / YY"
                  maxLength={7}
                  className="w-full border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 dark:text-white placeholder-gray-400"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-600 dark:text-gray-300 mb-1">CVV</label>
                <input
                  type="password"
                  placeholder="•••"
                  maxLength={3}
                  className="w-full border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 dark:text-white placeholder-gray-400"
                />
              </div>
            </div>
            <p className="text-[11px] text-gray-400">Your card details are used for reference only and are not stored.</p>
          </motion.div>
        )}
      </div>

      {/* Sticky Pay Button */}
      <div
        className="fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-900 border-t border-gray-100 dark:border-gray-700 px-5 pt-4 pb-6"
        style={{ paddingBottom: 'max(24px, env(safe-area-inset-bottom))' }}
      >
        <Button
          fullWidth
          size="lg"
          onClick={() => onSuccess(method)}
          isLoading={isPlacingOrder}
          disabled={method === 'UPI' && !upiId.trim()}
        >
          Confirm & Pay ₹{total}
        </Button>
      </div>
    </motion.div>
  );
};

const OrderSuccessView = ({ orderId, onViewOrders }: any) => {
  useEffect(() => {
    const timer = setTimeout(() => onViewOrders(), 2500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <motion.div
      initial={{ scale: 0.85, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className="flex flex-col items-center justify-center min-h-full p-6 text-center"
    >
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 200, damping: 14, delay: 0.1 }}
        className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mb-6"
      >
        <CheckCircle className="text-green-500" size={48} />
      </motion.div>
      <h1 className="text-3xl font-bold mb-2">Order Placed!</h1>
      <p className="text-gray-500 mb-1">Order #{orderId.slice(-6).toUpperCase()}</p>
      <p className="text-sm text-gray-400 mb-10">Redirecting to your orders…</p>
      <Button fullWidth onClick={onViewOrders}>View Orders</Button>
    </motion.div>
  );
};



const ProfileView = ({ user, onLogout }: any) => {
  const [orders, setOrders] = React.useState<Order[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    const unsub = subscribeToStudentOrders(user.id, (data) => {
      setOrders(data);
      setLoading(false);
    });
    return () => unsub();
  }, [user.id]);

  const totalSpent = orders.reduce((sum, o) => sum + o.total, 0);

  const statusStyle = (status: string) => {
    if (status === 'COMPLETED') return 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400';
    if (status === 'READY') return 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400';
    return 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400';
  };

  const statusLabel = (status: string) => {
    if (status === 'COMPLETED') return 'Completed';
    if (status === 'READY') return 'Ready';
    return 'Pending';
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col min-h-full pb-8">

      {/* Hero header — avatar + name + USN + inline stats */}
      <div className="bg-gradient-to-br from-emerald-600 to-teal-700 px-5 pt-14 pb-6 flex flex-col items-center">
        <div className="w-20 h-20 rounded-full bg-white/20 flex items-center justify-center text-3xl font-bold text-white mb-3 ring-4 ring-white/30">
          {user.name.charAt(0).toUpperCase()}
        </div>
        <h1 className="text-xl font-bold text-white">{user.name}</h1>
        <p className="text-emerald-200 text-sm mt-0.5 mb-5">{user.usn || user.email || 'Student'}</p>

        {/* Inline stats */}
        <div className="flex items-center gap-6 bg-white/10 rounded-2xl px-6 py-3 w-full max-w-xs justify-center">
          <div className="text-center">
            <p className="text-xl font-bold text-white">{loading ? '—' : orders.length}</p>
            <p className="text-[11px] text-emerald-200 mt-0.5">Orders</p>
          </div>
          <div className="w-px h-8 bg-white/20" />
          <div className="text-center">
            <p className="text-xl font-bold text-white">{loading ? '—' : `₹${totalSpent}`}</p>
            <p className="text-[11px] text-emerald-200 mt-0.5">Total Spent</p>
          </div>
        </div>
      </div>

      {/* Order history */}
      <div className="px-5 mt-6">
        <h2 className="text-base font-bold text-gray-800 dark:text-gray-100 mb-3 flex items-center gap-2">
          <Clock size={16} /> Order History
        </h2>

        {loading ? (
          <div className="flex justify-center py-12"><Loader2 className="animate-spin text-gray-400" /></div>
        ) : orders.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <ShoppingBag size={40} className="mx-auto mb-3 opacity-30" />
            <p className="text-sm">No orders yet</p>
          </div>
        ) : (
          <div className="space-y-3">
            {orders.map((order) => (
              <div key={order.id} className="bg-white dark:bg-gray-800 rounded-2xl p-4 border border-gray-100 dark:border-gray-700 shadow-sm">
                {/* Order header */}
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-gray-500 uppercase tracking-wide">#{order.id.slice(-6).toUpperCase()}</span>
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${statusStyle(order.status)}`}>
                      {statusLabel(order.status)}
                    </span>
                    <span className="text-[10px] text-gray-400 bg-gray-100 dark:bg-gray-700 px-2 py-0.5 rounded-full uppercase">
                      {order.paymentMethod}
                    </span>
                  </div>
                </div>

                {/* Items */}
                <div className="space-y-0.5 mb-2">
                  {order.items.map((item: any, i: number) => (
                    <div key={i} className="flex justify-between text-sm">
                      <span className="text-gray-600 dark:text-gray-300">
                        <span className="font-semibold">{item.quantity}×</span> {item.name}
                      </span>
                      <span className="text-gray-400">₹{item.price * item.quantity}</span>
                    </div>
                  ))}
                </div>

                {/* Footer */}
                <div className="flex justify-between items-center pt-2 border-t border-gray-100 dark:border-gray-700">
                  <span className="text-[11px] text-gray-400">
                    {order.timestamp instanceof Date
                      ? order.timestamp.toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })
                      : ''}
                  </span>
                  <span className="font-bold text-gray-900 dark:text-white text-sm">₹{order.total}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Logout */}
      <div className="px-5 mt-8">
        <button
          onClick={onLogout}
          className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl border-2 border-red-200 dark:border-red-800 text-red-500 font-semibold text-sm hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
        >
          <LogOut size={16} /> Sign Out
        </button>
      </div>
    </motion.div>
  );
};
