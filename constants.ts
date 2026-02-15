import { MenuItem, Order, UserRole } from './types';

// NOTE: Authentication is now handled via Firebase.
// Student data is stored in the 'users' collection.
// Chef access codes are stored in the 'chef_codes' collection.
// Menu items are stored in the 'menu' collection.

export const INITIAL_MENU_ITEMS: MenuItem[] = [
  // Chats (Snacks)
  {
    id: 'c1',
    name: 'Pani Puri',
    description: 'Crispy hollow puris filled with spicy tangy water and potatoes.',
    price: 40,
    imageUrl: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?q=80&w=600&auto=format&fit=crop',
    category: 'Chats',
    available: true
  },
  {
    id: 'c2',
    name: 'Masala Puri',
    description: 'Crushed puris topped with hot peas gravy, onions, and chutneys.',
    price: 45,
    imageUrl: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?q=80&w=600&auto=format&fit=crop',
    category: 'Chats',
    available: true
  },
  {
    id: 'c3',
    name: 'Samosa Chat',
    description: 'Smashed samosas topped with chickpea curry, yogurt, and spices.',
    price: 50,
    imageUrl: 'https://images.unsplash.com/photo-1601050690117-94f5f6fa8bd7?q=80&w=600&auto=format&fit=crop',
    category: 'Chats',
    available: true
  },
  
  // Lunch
  {
    id: 'l1',
    name: 'North Indian Thali',
    description: 'Complete meal with Roti, Paneer Butter Masala, Dal, Rice, and Sweet.',
    price: 120,
    imageUrl: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?q=80&w=600&auto=format&fit=crop',
    category: 'Lunch',
    available: true
  },
  {
    id: 'l2',
    name: 'Chicken Biryani',
    description: 'Aromatic basmati rice cooked with tender chicken and spices.',
    price: 180,
    imageUrl: 'https://images.unsplash.com/photo-1589302168068-964664d93dc0?q=80&w=600&auto=format&fit=crop',
    category: 'Lunch',
    available: true
  },
  {
    id: 'l3',
    name: 'Veggie Pizza',
    description: 'Loaded with bell peppers, onions, olives, and mozzarella.',
    price: 220,
    imageUrl: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?q=80&w=600&auto=format&fit=crop', 
    category: 'Lunch',
    available: true
  },
  {
    id: 'l4',
    name: 'Rajma Chawal',
    description: 'Comforting kidney beans curry served with steamed rice.',
    price: 90,
    imageUrl: 'https://images.unsplash.com/photo-1626502422031-64b1f4817a22?q=80&w=600&auto=format&fit=crop',
    category: 'Lunch',
    available: true
  },

  // Beverages
  {
    id: 'b1',
    name: 'Mango Lassi',
    description: 'Refreshing yogurt-based mango drink.',
    price: 60,
    imageUrl: 'https://images.unsplash.com/photo-1541658016709-82535e94bc69?q=80&w=600&auto=format&fit=crop',
    category: 'Beverages',
    available: true
  },
  {
    id: 'b2',
    name: 'Cold Coffee',
    description: 'Chilled coffee blended with ice cream and chocolate syrup.',
    price: 80,
    imageUrl: 'https://images.unsplash.com/photo-1572490122747-3968b75cc699?q=80&w=600&auto=format&fit=crop',
    category: 'Beverages',
    available: true
  },
  {
    id: 'b3',
    name: 'Masala Chai',
    description: 'Traditional Indian spiced tea.',
    price: 20,
    imageUrl: 'https://images.unsplash.com/photo-1619066045029-5c7e8537bd8c?q=80&w=600&auto=format&fit=crop',
    category: 'Beverages',
    available: true
  },

  // Others
  {
    id: 'o1',
    name: 'Classic Burger',
    description: 'Juicy beef patty with lettuce, tomato, and special sauce.',
    price: 110,
    imageUrl: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?q=80&w=600&auto=format&fit=crop',
    category: 'Chats', 
    available: true
  },
  {
    id: 'o2',
    name: 'Chocolate Lava Cake',
    description: 'Warm chocolate cake with a molten chocolate center.',
    price: 95,
    imageUrl: 'https://images.unsplash.com/photo-1624353365286-3f8d62daad51?q=80&w=600&auto=format&fit=crop',
    category: 'Dessert',
    available: false
  },
];

export const MOCK_ORDERS: Order[] = [
  {
    id: '101',
    studentName: 'Alice Johnson',
    items: [INITIAL_MENU_ITEMS[0], INITIAL_MENU_ITEMS[8]], // Pani Puri + Mango Lassi
    total: 100,
    status: 'PREPARING',
    timestamp: new Date()
  },
  {
    id: '102',
    studentName: 'Bob Smith',
    items: [INITIAL_MENU_ITEMS[3]], // North Indian Thali
    total: 120,
    status: 'PENDING',
    timestamp: new Date(Date.now() - 1000 * 60 * 5) // 5 mins ago
  }
];