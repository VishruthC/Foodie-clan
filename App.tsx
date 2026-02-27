import React, { useState, useEffect } from 'react';
import { Toaster } from 'react-hot-toast';
import { User, UserRole } from './types';
import { LoginScreen } from './pages/LoginScreen';
import { StudentDashboard } from './pages/StudentDashboard';
import { ChefDashboard } from './pages/ChefDashboard';
import { auth } from './services/firebaseConfig';
import { getUserProfile, logoutUser } from './services/authService';
import { Loader2 } from 'lucide-react';
import { App as CapacitorApp } from '@capacitor/app';

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(async (firebaseUser) => {
      if (firebaseUser) {
        try {
          const userProfile = await getUserProfile(firebaseUser.uid);
          if (userProfile) {
            setUser(userProfile);
          } else {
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
        setUser(null);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // History Guard & Hardware Back Button: Ensure we don't exit the app if logged in and at the root
  useEffect(() => {
    if (!user) return;

    const handlePopState = (event: PopStateEvent) => {
      // If the user is logged in and they try to go back to the empty state (root),
      // we push them back to #home to prevent the app from closing.
      if (!window.location.hash || window.location.hash === '#') {
        window.history.pushState({ tab: 'home' }, '', '#home');
      }
    };

    window.addEventListener('popstate', handlePopState);

    // Intercept hardware Android back button
    const backButtonListener = CapacitorApp.addListener('backButton', ({ canGoBack }) => {
      // If we are at the root or hash is #home, exit instead of navigating back
      if (!window.location.hash || window.location.hash === '#' || window.location.hash === '#home') {
        CapacitorApp.exitApp();
      } else {
        window.history.back();
      }
    });

    return () => {
        window.removeEventListener('popstate', handlePopState);
        backButtonListener.then(listener => listener.remove());
    };
  }, [user]);

  const handleLogin = (loggedInUser: User) => {
    // When logging in, push the initial dashboard state to history
    window.history.pushState({ tab: 'home' }, '', '#home');
    setUser(loggedInUser);
  };

  const handleLogout = async () => {
    if (user?.role === UserRole.STUDENT) {
        await logoutUser();
    }
    setUser(null);
    window.location.hash = '';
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
      <Toaster position="top-center" />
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