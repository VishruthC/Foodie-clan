import { db } from './firebaseConfig';
import { Order, CartItem } from '../types';
import firebase from 'firebase/compat/app';

const COLLECTION_NAME = 'orders';

/**
 * Places a new order in Firestore.
 */
export const placeOrder = async (
  studentName: string,
  studentId: string,
  items: CartItem[],
  total: number,
  paymentMethod: 'UPI' | 'CARD'
): Promise<string> => {
  try {
    const orderRef = db.collection(COLLECTION_NAME).doc();
    const newOrder = {
      id: orderRef.id,
      studentName,
      studentId,
      items,
      total,
      paymentMethod,
      status: 'PENDING',
      timestamp: firebase.firestore.FieldValue.serverTimestamp()
    };

    await orderRef.set(newOrder);
    return orderRef.id;
  } catch (error) {
    console.error("Error placing order:", error);
    throw new Error("Failed to place order. Please try again.");
  }
};

/**
 * Subscribes to real-time order updates.
 * Returns an unsubscribe function.
 */
export const subscribeToOrders = (onUpdate: (orders: Order[]) => void) => {
  return db.collection(COLLECTION_NAME)
    .orderBy('timestamp', 'desc') // Latest orders first
    .onSnapshot((snapshot) => {
      const orders = snapshot.docs.map(doc => {
        const data = doc.data();
        return {
          ...data,
          id: doc.id,
          // Convert Firestore Timestamp to JS Date safely
          timestamp: data.timestamp?.toDate() || new Date()
        } as Order;
      });
      onUpdate(orders);
    }, (error) => {
      console.error("Order subscription error:", error);
    });
};

/**
 * Subscribes to a single order's real-time updates.
 */
export const subscribeToOrder = (orderId: string, onUpdate: (order: Order) => void) => {
  return db.collection(COLLECTION_NAME).doc(orderId)
    .onSnapshot((doc) => {
      if (doc.exists) {
        const data = doc.data();
        onUpdate({
          ...data,
          id: doc.id,
          timestamp: data?.timestamp?.toDate() || new Date()
        } as Order);
      }
    }, (error) => {
      console.error("Single order subscription error:", error);
    });
};

/**
 * Updates the status of a specific order.
 */
export const updateOrderStatus = async (orderId: string, status: Order['status']) => {
  try {
    await db.collection(COLLECTION_NAME).doc(orderId).update({ status });
  } catch (error) {
    console.error("Error updating order status:", error);
    throw new Error("Failed to update status.");
  }
};

/**
 * Subscribes to all orders placed by a specific student.
 * Returns an unsubscribe function.
 */
export const subscribeToStudentOrders = (studentId: string, onUpdate: (orders: Order[]) => void) => {
  return db.collection(COLLECTION_NAME)
    .where('studentId', '==', studentId)
    .orderBy('timestamp', 'desc')
    .onSnapshot((snapshot) => {
      const orders = snapshot.docs.map(doc => {
        const data = doc.data();
        return {
          ...data,
          id: doc.id,
          timestamp: data.timestamp?.toDate() || new Date()
        } as Order;
      });
      onUpdate(orders);
    }, (error) => {
      console.error("Student orders subscription error:", error);
    });
};
