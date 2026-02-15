import React from 'react';
import { User, Order } from '../types';
import { MOCK_ORDERS } from '../constants';
import { Button } from '../components/ui/Button';
import { LogOut, CheckCircle, Clock, Utensils } from 'lucide-react';

interface ChefDashboardProps {
  user: User;
  onLogout: () => void;
}

export const ChefDashboard: React.FC<ChefDashboardProps> = ({ user, onLogout }) => {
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
                    <span className="bg-yellow-100 text-yellow-800 text-xs font-bold px-2 py-1 rounded-full">2</span>
                </div>
                {MOCK_ORDERS.filter(o => o.status === 'PENDING').map(order => (
                    <OrderCard key={order.id} order={order} />
                ))}
            </div>

            {/* Preparing Column */}
             <div className="space-y-4">
                <div className="flex items-center justify-between mb-2">
                    <h2 className="text-lg font-bold text-gray-700 dark:text-gray-200">Preparing</h2>
                    <span className="bg-blue-100 text-blue-800 text-xs font-bold px-2 py-1 rounded-full">1</span>
                </div>
                {MOCK_ORDERS.filter(o => o.status === 'PREPARING').map(order => (
                    <OrderCard key={order.id} order={order} />
                ))}
            </div>

            {/* Ready Column */}
             <div className="space-y-4">
                <div className="flex items-center justify-between mb-2">
                    <h2 className="text-lg font-bold text-gray-700 dark:text-gray-200">Ready for Pickup</h2>
                    <span className="bg-green-100 text-green-800 text-xs font-bold px-2 py-1 rounded-full">0</span>
                </div>
                {/* Empty State */}
                <div className="border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-xl p-8 text-center">
                    <CheckCircle className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                    <p className="text-gray-500">No orders ready</p>
                </div>
            </div>
        </div>
      </main>
    </div>
  );
};

const OrderCard: React.FC<{ order: Order }> = ({ order }) => (
    <div className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow-sm border border-gray-200 dark:border-gray-700">
        <div className="flex justify-between items-start mb-4">
            <div>
                <h3 className="font-bold text-gray-900 dark:text-white">Order #{order.id}</h3>
                <p className="text-sm text-gray-500">{order.studentName}</p>
            </div>
            <div className="flex items-center text-xs text-gray-500 bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">
                <Clock className="w-3 h-3 mr-1" />
                {new Date(order.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </div>
        </div>
        
        <div className="space-y-2 mb-4">
            {order.items.map((item, idx) => (
                <div key={idx} className="flex justify-between text-sm">
                    <span className="text-gray-700 dark:text-gray-300">1x {item.name}</span>
                    <span className="text-gray-500">₹{item.price}</span>
                </div>
            ))}
        </div>

        <div className="border-t border-gray-100 dark:border-gray-700 pt-3 flex justify-between items-center">
            <span className="font-bold text-lg text-gray-900 dark:text-white">₹{order.total.toFixed(2)}</span>
            <Button size="sm">
                {order.status === 'PENDING' ? 'Start Cooking' : 'Mark Ready'}
            </Button>
        </div>
    </div>
);