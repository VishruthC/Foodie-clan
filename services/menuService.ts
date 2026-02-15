import { db } from './firebaseConfig';
import { MenuItem } from '../types';
import { INITIAL_MENU_ITEMS } from '../constants';

/**
 * Fetches the menu items from Firestore.
 * If the 'menu' collection is empty, it automatically seeds it with INITIAL_MENU_ITEMS.
 */
export const getMenu = async (): Promise<MenuItem[]> => {
  try {
    const snapshot = await db.collection('menu').get();
    
    // Auto-seed if empty (First run migration strategy)
    if (snapshot.empty) {
      console.log("Menu collection empty. Seeding initial data to Firestore...");
      const batch = db.batch();
      
      INITIAL_MENU_ITEMS.forEach((item) => {
        const docRef = db.collection('menu').doc(item.id);
        batch.set(docRef, item);
      });
      
      await batch.commit();
      console.log("Seeding complete.");
      return INITIAL_MENU_ITEMS;
    }

    return snapshot.docs.map(doc => doc.data() as MenuItem);
  } catch (error) {
    console.error("Error loading menu:", error);
    // Fallback to initial data if offline or error, ensuring app usability
    return INITIAL_MENU_ITEMS;
  }
};