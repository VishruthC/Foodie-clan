import React, { useState, useEffect } from 'react';
import { User, MenuItem, CartItem, Order } from '../types';
import { getMenu } from '../services/menuService';
import { placeOrder, subscribeToOrder } from '../services/orderService';
import { MenuItemCard } from '../components/MenuItemCard';
import { Button } from '../components/ui/Button';
import { 
  ShoppingBag, 
  LogOut, 
  Bell, 
  Home, 
  User as UserIcon, 
  Utensils, 
  Coffee, 
  ChevronRight, 
  ChevronLeft, 
  ShoppingBasket,
  Sandwich,
  CreditCard,
  Wallet,
  CheckCircle,
  ArrowRight,
  Loader2,
  Clock,
  ChefHat,
  Package
} from 'lucide-react';
import toast from 'react-hot-toast';
import clsx from 'clsx';
import { motion, AnimatePresence } from 'framer-motion';

interface StudentDashboardProps {
  user: User;
  onLogout: () => void;
}

type Tab = 'home' | 'orders' | 'profile' | 'payment' | 'success' | 'tracking';

export const StudentDashboard: React.FC<StudentDashboardProps> = ({ user, onLogout }) => {
  const [activeTab, setActiveTab] = useState<Tab>('home');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [lastOrderId, setLastOrderId] = useState<string | null>(null);
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  
  // Menu State
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [isLoadingMenu, setIsLoadingMenu] = useState(true);

  useEffect(() => {
    const loadMenu = async () => {
      setIsLoadingMenu(true);
      const items = await getMenu();
      setMenuItems(items);
      setIsLoadingMenu(false);
    };
    loadMenu();
  }, []);

  // Add item to cart (increments if exists)
  const addToCart = (item: MenuItem) => {
    // Single Section Constraint Logic
    if (cart.length > 0) {
      const currentSection = cart[0].category;
      if (currentSection !== item.category) {
        toast.error(`You can only order from ${currentSection} at a time. Clear cart to switch sections.`, {
          duration: 4000,
          style: {
            border: '1px solid #FF4B4B',
            padding: '16px',
            color: '#FF4B4B',
            background: '#FFE5E5',
          },
          iconTheme: {
            primary: '#FF4B4B',
            secondary: '#FFFAEE',
          },
        });
        return;
      }
    }

    setCart(prevCart => {
      const existingItem = prevCart.find(i => i.id === item.id);
      if (existingItem) {
        return prevCart.map(i => 
          i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prevCart, { ...item, quantity: 1 }];
    });
    
    // Only show toast for the first add to avoid spamming while incrementing
    const isNew = !cart.find(c => c.id === item.id);
    if(isNew) toast.success(`${item.name} added to cart!`);
  };

  // Remove item or decrement quantity
  const removeFromCart = (item: MenuItem) => {
    setCart(prevCart => {
      const existingItem = prevCart.find(i => i.id === item.id);
      if (existingItem && existingItem.quantity > 1) {
        return prevCart.map(i => 
          i.id === item.id ? { ...i, quantity: i.quantity - 1 } : i
        );
      }
      return prevCart.filter(i => i.id !== item.id);
    });
  };

  const clearCart = () => {
    setCart([]);
    toast.success("Cart cleared");
  };

  const handleTabChange = (tab: Tab) => {
    // Prevent leaving payment/success flows via nav bar accidentally, or handle it gracefully
    if (activeTab === 'success' && tab !== 'home') {
       // Allow navigation away from success
    }
    setActiveTab(tab);
    if (tab === 'home') {
      setSelectedCategory(null);
    }
  };

  const handleCheckout = () => {
    if (cart.length === 0) {
      toast.error("Your cart is empty");
      return;
    }
    setActiveTab('payment');
  };

  const handlePaymentSuccess = async () => {
    setIsPlacingOrder(true);
    try {
      const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
      const orderId = await placeOrder(user.name, user.id, cart, total);
      
      setLastOrderId(orderId);
      setCart([]); // Clear cart
      setActiveTab('success');
    } catch (error: any) {
      toast.error(error.message || "Failed to place order");
    } finally {
      setIsPlacingOrder(false);
    }
  };

  const cartTotalItems = cart.reduce((acc, item) => acc + item.quantity, 0);

  // Hide Bottom Nav on Payment and Success and Tracking screens
  const showBottomNav = activeTab !== 'payment' && activeTab !== 'success' && activeTab !== 'tracking';

  if (isLoadingMenu) {
    return (
      <div className="min-h-screen bg-white dark:bg-gray-900 flex items-center justify-center">
        <Loader2 className="w-10 h-10 text-primary-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col font-sans">
      
      {/* Main Content Area */}
      <main 
        className={clsx(
          "flex-grow overflow-y-auto", 
          // Padding matches the visual height of the nav (h-16 = 4rem) plus safe area
          showBottomNav ? "pb-[calc(4rem+env(safe-area-inset-bottom))]" : "pb-[env(safe-area-inset-bottom)]"
        )}
      >
        <div className="max-w-md mx-auto min-h-full">
          
          <AnimatePresence mode="wait">
            {activeTab === 'home' && !selectedCategory && (
               <DashboardHome 
                 user={user} 
                 onCategorySelect={setSelectedCategory} 
                 cartCount={cartTotalItems}
               />
            )}
            
            {activeTab === 'home' && selectedCategory && (
              <CategoryView 
                category={selectedCategory}
                menuItems={menuItems}
                onBack={() => setSelectedCategory(null)}
                onAdd={addToCart}
                onRemove={removeFromCart}
                cart={cart}
              />
            )}

            {activeTab === 'orders' && (
              <OrdersView 
                cart={cart} 
                onAdd={addToCart} 
                onRemove={removeFromCart} 
                onClearCart={clearCart} 
                onCheckout={handleCheckout}
              />
            )}

            {activeTab === 'payment' && (
              <PaymentView 
                cart={cart}
                onBack={() => setActiveTab('orders')}
                onSuccess={handlePaymentSuccess}
                isPlacingOrder={isPlacingOrder}
              />
            )}

            {activeTab === 'success' && (
              <OrderSuccessView 
                orderId={lastOrderId!} 
                onTrackStatus={() => setActiveTab('tracking')} 
              />
            )}
            
            {activeTab === 'tracking' && lastOrderId && (
              <OrderStatusView 
                orderId={lastOrderId} 
                onBack={() => setActiveTab('home')}
              />
            )}

            {activeTab === 'profile' && (
               <ProfileView user={user} onLogout={onLogout} />
            )}
          </AnimatePresence>

        </div>
      </main>

      {/* Bottom Navigation */}
      {showBottomNav && (
        <nav className="fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 z-50 pb-[env(safe-area-inset-bottom)]">
          {/* Grid layout for equal spacing matching the reference */}
          <div className="grid grid-cols-3 h-16 max-w-md mx-auto">
              <NavButton 
                  active={activeTab === 'home'} 
                  onClick={() => handleTabChange('home')} 
                  icon={<Home size={24} strokeWidth={activeTab === 'home' ? 2.5 : 2} />} 
                  label="Home" 
              />
              <NavButton 
                  active={activeTab === 'orders'} 
                  onClick={() => handleTabChange('orders')} 
                  icon={<ShoppingBag size={24} strokeWidth={activeTab === 'orders' ? 2.5 : 2} />} 
                  label="Orders" 
                  badge={cartTotalItems}
              />
              <NavButton 
                  active={activeTab === 'profile'} 
                  onClick={() => handleTabChange('profile')} 
                  icon={<UserIcon size={24} strokeWidth={activeTab === 'profile' ? 2.5 : 2} />} 
                  label="Profile" 
              />
          </div>
        </nav>
      )}
    </div>
  );
};

// --- Sub Components ---

const NavButton = ({ active, onClick, icon, label, badge }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string, badge?: number }) => (
    <button 
        onClick={onClick}
        className="group flex flex-col items-center justify-center h-full relative active:bg-gray-50 dark:active:bg-gray-700/50 transition-colors"
    >
        <div className={clsx(
            "relative mb-1 transition-colors duration-200",
            active ? "text-orange-500" : "text-gray-400 dark:text-gray-500 group-hover:text-gray-600 dark:group-hover:text-gray-300"
        )}>
            {icon}
            {badge ? (
              <span className="absolute -top-1 -right-2 bg-red-500 text-white text-[10px] font-bold h-4 min-w-[16px] px-0.5 rounded-full flex items-center justify-center border-2 border-white dark:border-gray-800 shadow-sm">
                {badge > 9 ? '9+' : badge}
              </span>
            ) : null}
        </div>
        <span className={clsx(
            "text-[10px] font-medium transition-colors",
             active ? "text-orange-500" : "text-gray-400 dark:text-gray-500"
        )}>
            {label}
        </span>
    </button>
);

const DashboardHome = ({ user, onCategorySelect, cartCount }: { user: User, onCategorySelect: (c: string) => void, cartCount: number }) => {
  return (
    <motion.div 
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      // Increased top padding to 3rem + safe area. Ensures status bar doesn't overlap header.
      className="p-6 pt-[calc(3rem+env(safe-area-inset-top))] space-y-6"
    >
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-xs font-bold text-gray-400 tracking-wider uppercase mb-1">Campus Hub</h2>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white tracking-tight">Food Court</h1>
        </div>
        <div className="flex items-center gap-3">
           <button className="relative p-2 text-gray-600 dark:text-gray-300">
             <Bell className="w-6 h-6" />
             <span className="absolute top-2 right-2 w-2 h-2 bg-amber-400 rounded-full border-2 border-white dark:border-gray-900"></span>
           </button>
           <div className="w-10 h-10 rounded-full bg-gray-200 overflow-hidden border-2 border-white shadow-sm">
              <div className="w-full h-full bg-emerald-700 flex items-center justify-center text-white font-bold">
                 {user.name.charAt(0)}
              </div>
           </div>
        </div>
      </div>

      <div className="pt-2">
         <h3 className="text-lg font-semibold text-gray-600 dark:text-gray-300">Select Category</h3>
      </div>

      {/* Category Grid - Layout from image */}
      <div className="space-y-4">
        {/* Row 1: Chats (Big Card) */}
        <CategoryCard 
          title="Chats"
          subtitle="Snacks & Social"
          icon={<Utensils className="w-8 h-8 text-amber-500" />}
          onClick={() => onCategorySelect('Chats')}
          className="w-full aspect-[2/1] bg-white dark:bg-gray-800"
        />

        {/* Row 2: Lunch & Beverages */}
        <div className="grid grid-cols-2 gap-4">
           <CategoryCard 
            title="Lunch"
            subtitle="Main Meals"
            icon={<Sandwich className="w-8 h-8 text-amber-500" />}
            onClick={() => onCategorySelect('Lunch')}
            className="aspect-square bg-white dark:bg-gray-800"
          />
           <CategoryCard 
            title="Beverages"
            subtitle="Drinks & Coffee"
            icon={<Coffee className="w-8 h-8 text-amber-500" />}
            onClick={() => onCategorySelect('Beverages')}
            className="aspect-square bg-white dark:bg-gray-800"
          />
        </div>
      </div>

      {/* Discount Banner */}
      <div className="bg-amber-50 dark:bg-amber-900/20 rounded-2xl p-6 flex justify-between items-center border border-amber-100 dark:border-amber-900/50 cursor-pointer hover:bg-amber-100 transition-colors">
         <div>
            <p className="text-amber-500 font-bold mb-1">Student Discount</p>
            <p className="text-gray-600 dark:text-gray-300 text-sm">Get 10% off on all Lunch deals</p>
         </div>
         <div className="bg-white/50 dark:bg-black/20 p-2 rounded-full">
            <ChevronRight className="w-4 h-4 text-amber-600" />
         </div>
      </div>

    </motion.div>
  );
};

interface CategoryCardProps {
    title: string;
    subtitle: string;
    icon: React.ReactNode;
    onClick: () => void;
    className?: string;
}

const CategoryCard = ({ title, subtitle, icon, onClick, className }: CategoryCardProps) => (
    <button 
        onClick={onClick}
        className={clsx(
            "rounded-[32px] p-6 flex flex-col items-center justify-center gap-3 transition-all duration-300 hover:shadow-lg hover:scale-[1.02]",
            className
        )}
    >
        <div className="w-16 h-16 rounded-full bg-gray-50 dark:bg-gray-700 shadow-sm flex items-center justify-center mb-1">
            {icon}
        </div>
        <div className="text-center">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white">{title}</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">{subtitle}</p>
        </div>
    </button>
);

const CategoryView = ({ category, menuItems, onBack, onAdd, onRemove, cart }: { category: string, menuItems: MenuItem[], onBack: () => void, onAdd: (item: MenuItem) => void, onRemove: (item: MenuItem) => void, cart: CartItem[] }) => {
    // Filter items dynamically from the passed menuItems prop
    const items = menuItems.filter(i => i.category === category);
    
    return (
        <motion.div 
            initial={{ x: 20, opacity: 0 }} 
            animate={{ x: 0, opacity: 1 }} 
            exit={{ x: -20, opacity: 0 }}
            // Increased top padding to 3rem + safe area
            className="p-6 pt-[calc(3rem+env(safe-area-inset-top))] pb-20"
        >
            <div className="flex items-center gap-4 mb-8">
                <button onClick={onBack} className="p-2 rounded-full bg-gray-100 dark:bg-gray-800 hover:bg-gray-200">
                    <ChevronLeft className="w-6 h-6 text-gray-700 dark:text-gray-200" />
                </button>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{category}</h1>
            </div>

            {items.length === 0 ? (
                <div className="text-center py-10 text-gray-500">
                    <p>No items found in this category.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-6">
                    {items.map(item => {
                        const cartItem = cart.find(c => c.id === item.id);
                        return (
                            <MenuItemCard 
                                key={item.id}
                                item={item}
                                onAdd={onAdd}
                                onRemove={onRemove}
                                quantity={cartItem?.quantity || 0}
                            />
                        );
                    })}
                </div>
            )}
        </motion.div>
    );
};

const OrdersView = ({ cart, onAdd, onRemove, onClearCart, onCheckout }: { cart: CartItem[], onAdd: (item: MenuItem) => void, onRemove: (item: MenuItem) => void, onClearCart: () => void, onCheckout: () => void }) => {
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    return (
        <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} 
            // Increased top padding to 3rem + safe area
            className="p-6 pt-[calc(3rem+env(safe-area-inset-top))] pb-20 h-full flex flex-col"
        >
             <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Your Cart</h1>
             
             {cart.length === 0 ? (
                 <div className="flex-grow flex flex-col items-center justify-center text-gray-400">
                     <ShoppingBasket className="w-16 h-16 mb-4 opacity-20" />
                     <p>Your cart is empty</p>
                 </div>
             ) : (
                 <>
                    <div className="flex-grow space-y-4 overflow-y-auto">
                        <div className="bg-amber-50 dark:bg-amber-900/10 p-4 rounded-xl mb-4 border border-amber-100 dark:border-amber-800">
                            <p className="text-xs text-amber-700 dark:text-amber-400 font-semibold text-center">
                                Ordering from: <span className="font-bold uppercase">{cart[0].category}</span> section
                            </p>
                        </div>
                        {cart.map((item) => (
                            <div key={item.id} className="flex justify-between items-center py-4 border-b border-gray-100 dark:border-gray-800">
                                <div>
                                    <h4 className="font-bold text-gray-900 dark:text-white">{item.name}</h4>
                                    <p className="text-sm text-gray-500 mb-2">{item.category}</p>
                                    <div className="flex items-center gap-3">
                                        <button onClick={() => onRemove(item)} className="w-6 h-6 rounded bg-gray-100 dark:bg-gray-800 flex items-center justify-center font-bold text-gray-600">-</button>
                                        <span className="text-sm font-bold w-4 text-center">{item.quantity}</span>
                                        <button onClick={() => onAdd(item)} className="w-6 h-6 rounded bg-gray-100 dark:bg-gray-800 flex items-center justify-center font-bold text-gray-600">+</button>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <span className="block font-bold text-gray-900 dark:text-white">₹{(item.price * item.quantity).toFixed(2)}</span>
                                    <span className="text-xs text-gray-400">₹{item.price} each</span>
                                </div>
                            </div>
                        ))}
                    </div>
                    
                    <div className="pt-6 border-t border-gray-100 dark:border-gray-800 mt-4 space-y-4">
                        <div className="flex justify-between items-center text-xl font-bold text-gray-900 dark:text-white">
                            <span>Total</span>
                            <span>₹{total.toFixed(2)}</span>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <Button variant="outline" onClick={onClearCart}>
                                Clear Cart
                            </Button>
                            <Button onClick={onCheckout}>
                                Checkout
                            </Button>
                        </div>
                    </div>
                 </>
             )}
        </motion.div>
    );
};

const PaymentView = ({ cart, onBack, onSuccess, isPlacingOrder }: { cart: CartItem[], onBack: () => void, onSuccess: () => void, isPlacingOrder: boolean }) => {
  const [method, setMethod] = useState<'upi' | 'card' | 'wallet'>('upi');
  const [isProcessing, setIsProcessing] = useState(false);
  const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  const handlePay = () => {
    setIsProcessing(true);
    // Simulate payment processing
    setTimeout(() => {
      setIsProcessing(false);
      onSuccess();
    }, 1500);
  };

  return (
    <motion.div 
      initial={{ x: 20, opacity: 0 }} 
      animate={{ x: 0, opacity: 1 }} 
      exit={{ x: -20, opacity: 0 }}
      // Increased top padding to 3rem + safe area
      className="p-6 pt-[calc(3rem+env(safe-area-inset-top))] pb-8 h-full flex flex-col"
    >
      <div className="flex items-center gap-4 mb-8">
          <button onClick={onBack} disabled={isProcessing || isPlacingOrder} className="p-2 rounded-full bg-gray-100 dark:bg-gray-800 hover:bg-gray-200">
              <ChevronLeft className="w-6 h-6 text-gray-700 dark:text-gray-200" />
          </button>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Payment</h1>
      </div>

      <div className="bg-amber-500 rounded-2xl p-6 text-white mb-8 shadow-lg shadow-amber-500/20">
        <p className="text-amber-100 text-sm mb-1">Total Amount to Pay</p>
        <h2 className="text-4xl font-bold">₹{total.toFixed(2)}</h2>
      </div>

      <h3 className="font-bold text-gray-900 dark:text-white mb-4">Payment Method</h3>
      
      <div className="space-y-3 flex-grow">
        <button 
          onClick={() => setMethod('upi')}
          disabled={isProcessing || isPlacingOrder}
          className={clsx(
            "w-full p-4 rounded-xl border flex items-center gap-4 transition-all",
            method === 'upi' 
              ? "border-amber-500 bg-amber-50 dark:bg-amber-900/10 ring-1 ring-amber-500" 
              : "border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800"
          )}
        >
          <div className="w-10 h-10 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
             <span className="font-bold text-gray-600 dark:text-gray-300 text-xs">UPI</span>
          </div>
          <div className="flex-grow text-left">
            <p className="font-bold text-gray-900 dark:text-white">UPI / GPay / PhonePe</p>
            <p className="text-xs text-gray-500">Pay directly from bank</p>
          </div>
          {method === 'upi' && <div className="w-4 h-4 rounded-full bg-amber-500" />}
        </button>

        <button 
          onClick={() => setMethod('card')}
          disabled={isProcessing || isPlacingOrder}
          className={clsx(
            "w-full p-4 rounded-xl border flex items-center gap-4 transition-all",
            method === 'card' 
              ? "border-amber-500 bg-amber-50 dark:bg-amber-900/10 ring-1 ring-amber-500" 
              : "border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800"
          )}
        >
          <div className="w-10 h-10 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
             <CreditCard className="w-5 h-5 text-gray-600 dark:text-gray-300" />
          </div>
          <div className="flex-grow text-left">
            <p className="font-bold text-gray-900 dark:text-white">Credit / Debit Card</p>
            <p className="text-xs text-gray-500">Visa, Mastercard, Rupay</p>
          </div>
          {method === 'card' && <div className="w-4 h-4 rounded-full bg-amber-500" />}
        </button>

        <button 
          onClick={() => setMethod('wallet')}
          disabled={isProcessing || isPlacingOrder}
          className={clsx(
            "w-full p-4 rounded-xl border flex items-center gap-4 transition-all",
            method === 'wallet' 
              ? "border-amber-500 bg-amber-50 dark:bg-amber-900/10 ring-1 ring-amber-500" 
              : "border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800"
          )}
        >
          <div className="w-10 h-10 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
             <Wallet className="w-5 h-5 text-gray-600 dark:text-gray-300" />
          </div>
          <div className="flex-grow text-left">
            <p className="font-bold text-gray-900 dark:text-white">Campus Wallet</p>
            <p className="text-xs text-gray-500">Balance: ₹500.00</p>
          </div>
           {method === 'wallet' && <div className="w-4 h-4 rounded-full bg-amber-500" />}
        </button>
      </div>

      <div className="mt-6">
        <Button 
          fullWidth 
          size="lg" 
          onClick={handlePay} 
          isLoading={isProcessing || isPlacingOrder}
          className="bg-gray-900 dark:bg-white dark:text-gray-900 text-white hover:bg-gray-800 dark:hover:bg-gray-100"
        >
          {isProcessing ? "Processing..." : isPlacingOrder ? "Placing Order..." : `Pay ₹${total.toFixed(2)}`}
        </Button>
      </div>
    </motion.div>
  );
};

const OrderSuccessView = ({ orderId, onTrackStatus }: { orderId: string, onTrackStatus: () => void }) => {
  return (
    <motion.div 
      initial={{ scale: 0.9, opacity: 0 }} 
      animate={{ scale: 1, opacity: 1 }} 
      // Increased top padding to 3rem + safe area
      className="p-6 pt-[calc(3rem+env(safe-area-inset-top))] h-full flex flex-col items-center justify-center text-center"
    >
       <div className="w-24 h-24 rounded-full bg-green-100 flex items-center justify-center mb-6">
          <CheckCircle className="w-12 h-12 text-green-600" />
       </div>
       
       <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Order Placed!</h1>
       <p className="text-gray-500 mb-8">Your food is being prepared.</p>

       <div className="bg-gray-50 dark:bg-gray-800 rounded-2xl p-6 w-full max-w-sm mb-8 border border-gray-100 dark:border-gray-700">
          <p className="text-xs text-gray-400 uppercase tracking-wide font-bold mb-1">Order ID</p>
          <p className="text-3xl font-mono font-bold text-gray-900 dark:text-white tracking-widest">{orderId.slice(-6).toUpperCase()}</p>
       </div>

       <Button onClick={onTrackStatus} fullWidth className="mt-6">
         Track Order Status <ArrowRight className="w-4 h-4 ml-2" />
       </Button>
    </motion.div>
  );
};

const OrderStatusView = ({ orderId, onBack }: { orderId: string, onBack: () => void }) => {
  const [order, setOrder] = useState<Order | null>(null);

  useEffect(() => {
    const unsubscribe = subscribeToOrder(orderId, (updatedOrder) => {
      setOrder(updatedOrder);
    });
    return () => unsubscribe();
  }, [orderId]);

  if (!order) {
    return (
      <div className="flex items-center justify-center h-full pt-20">
        <Loader2 className="w-8 h-8 text-primary-500 animate-spin" />
      </div>
    );
  }

  const steps = [
    { status: 'PENDING', label: 'Order Placed', icon: <Package className="w-5 h-5" /> },
    { status: 'PREPARING', label: 'Preparing', icon: <ChefHat className="w-5 h-5" /> },
    { status: 'READY', label: 'Ready for Pickup', icon: <Utensils className="w-5 h-5" /> },
    { status: 'COMPLETED', label: 'Picked Up', icon: <CheckCircle className="w-5 h-5" /> },
  ];

  const currentStepIndex = steps.findIndex(s => s.status === order.status);

  return (
    <motion.div 
      initial={{ x: 20, opacity: 0 }} 
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: -20, opacity: 0 }}
      className="p-6 pt-[calc(3rem+env(safe-area-inset-top))] h-full flex flex-col"
    >
      <div className="flex items-center gap-4 mb-8">
          <button onClick={onBack} className="p-2 rounded-full bg-gray-100 dark:bg-gray-800 hover:bg-gray-200">
              <Home className="w-6 h-6 text-gray-700 dark:text-gray-200" />
          </button>
          <div>
             <h1 className="text-xl font-bold text-gray-900 dark:text-white">Order Status</h1>
             <p className="text-xs text-gray-500">#{order.id.slice(-6).toUpperCase()}</p>
          </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 mb-8">
         <div className="flex items-center justify-between mb-6">
            <span className="text-sm font-bold text-gray-500">Estimated Time</span>
            <span className="text-2xl font-bold text-primary-600">
               {order.status === 'COMPLETED' ? 'Done' : order.status === 'READY' ? 'Now' : '15 min'}
            </span>
         </div>
         
         <div className="relative space-y-8 pl-4">
             {/* Vertical Line */}
             <div className="absolute left-[19px] top-2 bottom-6 w-0.5 bg-gray-100 dark:bg-gray-700 -z-10"></div>
             
             {steps.map((step, index) => {
                 const isCompleted = index <= currentStepIndex;
                 const isActive = index === currentStepIndex;
                 
                 return (
                     <div key={step.status} className={clsx("flex items-center gap-4 relative", isCompleted ? "opacity-100" : "opacity-40")}>
                         <div className={clsx(
                             "w-10 h-10 rounded-full flex items-center justify-center border-4 transition-all duration-500",
                             isActive 
                               ? "bg-white border-primary-500 text-primary-600 shadow-lg shadow-primary-500/20 scale-110" 
                               : isCompleted 
                                 ? "bg-primary-500 border-primary-500 text-white" 
                                 : "bg-gray-100 dark:bg-gray-700 border-gray-100 dark:border-gray-700 text-gray-400"
                         )}>
                             {step.icon}
                         </div>
                         <div>
                             <p className={clsx("font-bold text-sm", isActive ? "text-primary-600" : "text-gray-900 dark:text-white")}>
                                 {step.label}
                             </p>
                             {isActive && (
                                 <p className="text-xs text-gray-500 animate-pulse">In Progress...</p>
                             )}
                         </div>
                     </div>
                 );
             })}
         </div>
      </div>

      <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-4 flex-grow">
          <h3 className="font-bold text-gray-900 dark:text-white mb-4 text-sm uppercase tracking-wider">Order Details</h3>
          <div className="space-y-3">
              {order.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between text-sm">
                      <span className="text-gray-700 dark:text-gray-300">
                          <span className="font-bold mr-2">{item.quantity}x</span> 
                          {item.name}
                      </span>
                      <span className="text-gray-500">₹{(item.price * item.quantity).toFixed(2)}</span>
                  </div>
              ))}
          </div>
          <div className="border-t border-gray-200 dark:border-gray-700 mt-4 pt-4 flex justify-between font-bold text-gray-900 dark:text-white">
              <span>Total Paid</span>
              <span>₹{order.total.toFixed(2)}</span>
          </div>
      </div>
    </motion.div>
  );
};

const ProfileView = ({ user, onLogout }: { user: User, onLogout: () => void }) => (
    <motion.div 
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} 
        // Increased top padding to 3rem + safe area
        className="p-6 pt-[calc(3rem+env(safe-area-inset-top))] flex flex-col items-center justify-center min-h-[60vh]"
    >
        <div className="w-24 h-24 rounded-full bg-emerald-100 flex items-center justify-center mb-6 text-emerald-600 text-4xl font-bold">
            {user.name.charAt(0)}
        </div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{user.name}</h2>
        <p className="text-gray-500 mb-2">{user.usn}</p>
        <div className="bg-gray-100 dark:bg-gray-800 px-4 py-1 rounded-full text-xs font-bold text-gray-500 uppercase tracking-wide mb-8">
            Student Account
        </div>
        
        <Button variant="outline" className="w-full max-w-xs text-red-500 hover:bg-red-50 hover:text-red-600 border-red-100" onClick={onLogout}>
            <LogOut className="w-4 h-4 mr-2" />
            Logout
        </Button>
    </motion.div>
);