import React, { useEffect, useState } from 'react';
import { User, Order } from '../types';
import { subscribeToOrders, updateOrderStatus } from '../services/orderService';
import { Button } from '../components/ui/Button';
import { LogOut, CheckCircle, Clock, Utensils, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

interface ChefDashboardProps {
  user: User;
  onLogout: () => void;
}

export const ChefDashboard: React.FC<ChefDashboardProps> = ({ user, onLogout }) => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Subscribe to real-time updates
    const unsubscribe = subscribeToOrders((updatedOrders) => {
      setOrders(updatedOrders);
      setLoading(false);
    });

    // Cleanup listener on unmount
    return () => unsubscribe();
  }, []);

  const handleStatusUpdate = async (orderId: string, newStatus: Order['status']) => {
    try {
        await updateOrderStatus(orderId, newStatus);
        toast.success(`Order marked as ${newStatus}`);
    } catch (error) {
        toast.error("Failed to update order");
    }
  };

  if (loading) {
      return (
          <div className="min-h-screen bg-gray-100 dark:bg-gray-900 flex items-center justify-center">
              <Loader2 className="w-8 h-8 text-primary-500 animate-spin" />
          </div>
      );
  }

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900">
      <nav className="bg-gray-900 text-white shadow-lg pt-[env(safe-area-inset-top)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
             <div className="flex items-center gap-3">
              <div className="p-2 bg-gray-800 rounded-lg">
                <Utensils className="w-6 h-6 text-primary-500" />
              </div>
              <span className="text-xl font-bold">Kitchen Dashboard</span>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-400">Logged in as {user.name}</span>
              <Button variant="secondary" onClick={onLogout} className="!bg-gray-800 hover:!bg-gray-700">
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-[env(safe-area-inset-bottom)]">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            
            {/* Pending Orders Column */}
            <div className="space-y-4">
                <div className="flex items-center justify-between mb-2">
                    <h2 className="text-lg font-bold text-gray-700 dark:text-gray-200">Pending</h2>
                    <span className="bg-yellow-100 text-yellow-800 text-xs font-bold px-2 py-1 rounded-full">
                        {orders.filter(o => o.status === 'PENDING').length}
                    </span>
                </div>
                {orders.filter(o => o.status === 'PENDING').map(order => (
                    <OrderCard key={order.id} order={order} onUpdateStatus={handleStatusUpdate} />
                ))}
                {orders.filter(o => o.status === 'PENDING').length === 0 && (
                    <p className="text-sm text-gray-400 italic">No pending orders.</p>
                )}
            </div>

            {/* Preparing Column */}
             <div className="space-y-4">
                <div className="flex items-center justify-between mb-2">
                    <h2 className="text-lg font-bold text-gray-700 dark:text-gray-200">Preparing</h2>
                    <span className="bg-blue-100 text-blue-800 text-xs font-bold px-2 py-1 rounded-full">
                         {orders.filter(o => o.status === 'PREPARING').length}
                    </span>
                </div>
                {orders.filter(o => o.status === 'PREPARING').map(order => (
                    <OrderCard key={order.id} order={order} onUpdateStatus={handleStatusUpdate} />
                ))}
                {orders.filter(o => o.status === 'PREPARING').length === 0 && (
                    <p className="text-sm text-gray-400 italic">Kitchen is clear.</p>
                )}
            </div>

            {/* Ready Column */}
             <div className="space-y-4">
                <div className="flex items-center justify-between mb-2">
                    <h2 className="text-lg font-bold text-gray-700 dark:text-gray-200">Ready for Pickup</h2>
                    <span className="bg-green-100 text-green-800 text-xs font-bold px-2 py-1 rounded-full">
                         {orders.filter(o => o.status === 'READY').length}
                    </span>
                </div>
                {orders.filter(o => o.status === 'READY').length === 0 ? (
                    <div className="border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-xl p-8 text-center">
                        <CheckCircle className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                        <p className="text-gray-500">No orders ready</p>
                    </div>
                ) : (
                    orders.filter(o => o.status === 'READY').map(order => (
                        <OrderCard key={order.id} order={order} onUpdateStatus={handleStatusUpdate} />
                    ))
                )}
            </div>
        </div>
      </main>
    </div>
  );
};

const OrderCard: React.FC<{ order: Order; onUpdateStatus: (id: string, status: Order['status']) => void }> = ({ order, onUpdateStatus }) => (
    <div className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow-sm border border-gray-200 dark:border-gray-700 transition-all hover:shadow-md">
        <div className="flex justify-between items-start mb-4">
            <div>
                <h3 className="font-bold text-gray-900 dark:text-white truncate max-w-[120px]" title={order.id}>#{order.id.slice(-6).toUpperCase()}</h3>
                <p className="text-sm text-gray-500">{order.studentName}</p>
            </div>
            <div className="flex items-center text-xs text-gray-500 bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">
                <Clock className="w-3 h-3 mr-1" />
                {new Date(order.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </div>
        </div>
        
        <div className="space-y-2 mb-4 border-t border-b border-gray-50 dark:border-gray-700 py-3">
            {order.items.map((item, idx) => (
                <div key={idx} className="flex justify-between text-sm">
                    <span className="text-gray-700 dark:text-gray-300">
                        <span className="font-bold mr-1">{item.quantity}x</span> 
                        {item.name}
                    </span>
                    <span className="text-gray-500">₹{item.price * item.quantity}</span>
                </div>
            ))}
        </div>

        <div className="flex justify-between items-center mt-2">
            <span className="font-bold text-lg text-gray-900 dark:text-white">₹{order.total.toFixed(2)}</span>
            
            {order.status === 'PENDING' && (
                 <Button size="sm" onClick={() => onUpdateStatus(order.id, 'PREPARING')}>
                    Start Cooking
                </Button>
            )}
            
            {order.status === 'PREPARING' && (
                 <Button size="sm" className="!bg-green-600 hover:!bg-green-700" onClick={() => onUpdateStatus(order.id, 'READY')}>
                    Mark Ready
                </Button>
            )}

            {order.status === 'READY' && (
                 <Button size="sm" variant="outline" onClick={() => onUpdateStatus(order.id, 'COMPLETED')}>
                    Complete
                </Button>
            )}
        </div>
    </div>
);