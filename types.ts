export enum UserRole {
  STUDENT = 'STUDENT',
  CHEF = 'CHEF',
  GUEST = 'GUEST'
}

export interface User {
  id: string;
  name: string;
  role: UserRole;
  usn?: string; // Only for students
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  category: string;
  available: boolean;
}

export interface CartItem extends MenuItem {
  quantity: number;
}

export interface Order {
  id: string;
  studentName: string;
  studentId: string;
  items: CartItem[];
  total: number;
  status: 'PENDING' | 'READY' | 'COMPLETED';
  paymentMethod: 'UPI' | 'CARD';
  timestamp: Date;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  role: UserRole | null;
}