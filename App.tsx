import React, { useState, useEffect } from 'react';
import { Toaster } from 'react-hot-toast';
import { User, UserRole } from './types';
import { LoginScreen } from './pages/LoginScreen';
import { StudentDashboard } from './pages/StudentDashboard';
import { ChefDashboard } from './pages/ChefDashboard';
import { auth } from './services/firebaseConfig';
import { getUserProfile, logoutUser } from './services/authService';
import { Loader2 } from 'lucide-react';

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Handle Session Persistence
  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(async (firebaseUser) => {
      if (firebaseUser) {
        // User is signed in. Fetch their profile from Firestore.
        try {
          const userProfile = await getUserProfile(firebaseUser.uid);
          if (userProfile) {
            setUser(userProfile);
          } else {
            // Fallback if firestore doc is missing but auth exists
            setUser({
                id: firebaseUser.uid,
                name: firebaseUser.displayName || 'Student',
                role: UserRole.STUDENT
            });
          }
        } catch (error) {
          console.error("Session restoration failed", error);
        }
      } else {
        // User is signed out
        setUser(null);
      }
      setLoading(false);
    });

    // Cleanup subscription
    return () => unsubscribe();
  }, []);

  const handleLogin = (loggedInUser: User) => {
    setUser(loggedInUser);
  };

  const handleLogout = async () => {
    if (user?.role === UserRole.STUDENT) {
        await logoutUser();
    }
    setUser(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-primary-50 dark:bg-gray-900 flex items-center justify-center">
        <Loader2 className="w-12 h-12 text-primary-600 animate-spin" />
      </div>
    );
  }

  return (
    <>
      <Toaster 
        position="top-center"
        toastOptions={{
          style: {
            background: '#333',
            color: '#fff',
          },
        }}
      />
      
      {!user ? (
        <LoginScreen onLoginSuccess={handleLogin} />
      ) : user.role === UserRole.STUDENT ? (
        <StudentDashboard user={user} onLogout={handleLogout} />
      ) : user.role === UserRole.CHEF ? (
        <ChefDashboard user={user} onLogout={handleLogout} />
      ) : (
        <div className="flex items-center justify-center min-h-screen text-red-500">
          Error: Unknown User Role
        </div>
      )}
    </>
  );
}

export default App;