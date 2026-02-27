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
        const unsubscribe = subscribeToOrders((updatedOrders) => {
            setOrders(updatedOrders);
            setLoading(false);
        });
        return () => unsubscribe();
    }, []);

    const handleMarkReady = async (orderId: string) => {
        try {
            await updateOrderStatus(orderId, 'READY');
            toast.success('Order marked as Ready!');
        } catch {
            toast.error('Failed to update order');
        }
    };

    const handleComplete = async (orderId: string) => {
        try {
            await updateOrderStatus(orderId, 'COMPLETED');
            toast.success('Order completed');
        } catch {
            toast.error('Failed to update order');
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-100 dark:bg-gray-900 flex items-center justify-center">
                <Loader2 className="w-8 h-8 text-primary-500 animate-spin" />
            </div>
        );
    }

    const pending = orders.filter(o => o.status === 'PENDING');
    const ready = orders.filter(o => o.status === 'READY');

    return (
        <div className="min-h-screen bg-gray-100 dark:bg-gray-900">
            {/* Top Nav */}
            <nav className="bg-gray-900 text-white shadow-lg pt-[env(safe-area-inset-top)]">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between h-16 items-center">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-gray-800 rounded-lg">
                                <Utensils className="w-6 h-6 text-primary-500" />
                            </div>
                            <span className="text-xl font-bold">Kitchen</span>
                        </div>
                        <div className="flex items-center gap-4">
                            <span className="text-sm text-gray-400 hidden sm:block">Chef: {user.name}</span>
                            <Button variant="secondary" onClick={onLogout} className="!bg-gray-800 hover:!bg-gray-700">
                                <LogOut className="w-4 h-4 mr-2" /> Logout
                            </Button>
                        </div>
                    </div>
                </div>
            </nav>

            <main className="max-w-4xl mx-auto px-4 py-8 pb-[env(safe-area-inset-bottom)]">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                    {/* Incoming / Pending */}
                    <div>
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-lg font-bold text-gray-700 dark:text-gray-200">Incoming Orders</h2>
                            <span className="bg-yellow-100 text-yellow-800 text-xs font-bold px-2 py-1 rounded-full">
                                {pending.length}
                            </span>
                        </div>
                        <div className="space-y-4">
                            {pending.length === 0 ? (
                                <p className="text-sm text-gray-400 italic">No pending orders.</p>
                            ) : (
                                pending.map(order => (
                                    <OrderCard key={order.id} order={order}>
                                        <Button size="sm" onClick={() => handleMarkReady(order.id)}>
                                            Mark Ready
                                        </Button>
                                    </OrderCard>
                                ))
                            )}
                        </div>
                    </div>

                    {/* Ready for Pickup */}
                    <div>
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-lg font-bold text-gray-700 dark:text-gray-200">Ready for Pickup</h2>
                            <span className="bg-green-100 text-green-800 text-xs font-bold px-2 py-1 rounded-full">
                                {ready.length}
                            </span>
                        </div>
                        <div className="space-y-4">
                            {ready.length === 0 ? (
                                <div className="border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-xl p-8 text-center">
                                    <CheckCircle className="w-10 h-10 text-gray-300 mx-auto mb-2" />
                                    <p className="text-gray-400 text-sm">Nothing ready yet</p>
                                </div>
                            ) : (
                                ready.map(order => (
                                    <OrderCard key={order.id} order={order}>
                                        <Button size="sm" variant="outline" onClick={() => handleComplete(order.id)}>
                                            Complete
                                        </Button>
                                    </OrderCard>
                                ))
                            )}
                        </div>
                    </div>

                </div>
            </main>
        </div>
    );
};

const OrderCard: React.FC<{ order: Order; children: React.ReactNode }> = ({ order, children }) => (
    <div className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow-sm border border-gray-200 dark:border-gray-700">
        <div className="flex justify-between items-start mb-3">
            <div>
                <h3 className="font-bold text-gray-900 dark:text-white">#{order.id.slice(-6).toUpperCase()}</h3>
                <p className="text-sm text-gray-500">{order.studentName}</p>
            </div>
            <div className="flex items-center text-xs text-gray-500 bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">
                <Clock className="w-3 h-3 mr-1" />
                {new Date(order.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </div>
        </div>
        <div className="space-y-1 mb-4 border-t border-gray-100 dark:border-gray-700 pt-3">
            {order.items.map((item, idx) => (
                <div key={idx} className="flex justify-between text-sm">
                    <span className="text-gray-700 dark:text-gray-300">
                        <span className="font-bold mr-1">{item.quantity}×</span>{item.name}
                    </span>
                    <span className="text-gray-400">₹{item.price * item.quantity}</span>
                </div>
            ))}
        </div>
        <div className="flex justify-between items-center">
            <span className="font-bold text-gray-900 dark:text-white">₹{order.total.toFixed(2)}</span>
            {children}
        </div>
    </div>
);