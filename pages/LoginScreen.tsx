import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { User, UserRole } from '../types';
import { useAuthViewModel } from '../hooks/useAuthViewModel';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { ChefHat, GraduationCap, Lock, Calendar, User as UserIcon, Type } from 'lucide-react';
import { DatePickerModal } from '../components/ui/DatePickerModal';
import clsx from 'clsx';

interface LoginScreenProps {
  onLoginSuccess: (user: User) => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ onLoginSuccess }) => {
  const [activeRole, setActiveRole] = useState<UserRole>(UserRole.STUDENT);
  const [isSignUp, setIsSignUp] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const vm = useAuthViewModel(onLoginSuccess);

  const handleRoleSwitch = (role: UserRole) => {
    setActiveRole(role);
    // Reset signup state when switching to chef
    if (role === UserRole.CHEF) {
        setIsSignUp(false);
    }
  };

  return (
    // Increased top padding to 3rem + safe-area
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-orange-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-4 pt-[calc(3rem+env(safe-area-inset-top))] pb-[calc(1rem+env(safe-area-inset-bottom))]">
      <div className="w-full max-w-md">
        
        {/* Header Logo Area */}
        <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-primary-600 text-white mb-4 shadow-xl">
                <ChefHat size={40} />
            </div>
            <h1 className="text-4xl font-extrabold text-gray-900 dark:text-white tracking-tight">Foodie clan</h1>
            <p className="text-gray-500 dark:text-gray-400 mt-2 font-medium">College Food Court App</p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl overflow-hidden border border-gray-100 dark:border-gray-700">
          {/* Toggle Header */}
          <div className="flex border-b border-gray-100 dark:border-gray-700">
            <button
              onClick={() => handleRoleSwitch(UserRole.STUDENT)}
              className={clsx(
                "flex-1 py-4 text-sm font-semibold flex items-center justify-center gap-2 transition-colors relative",
                activeRole === UserRole.STUDENT 
                  ? "text-primary-600 dark:text-primary-400 bg-primary-50/50 dark:bg-gray-800" 
                  : "text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
              )}
            >
              <GraduationCap className="w-5 h-5" />
              Student
              {activeRole === UserRole.STUDENT && (
                <motion.div 
                  layoutId="activeTab"
                  className="absolute bottom-0 left-0 right-0 h-1 bg-primary-600"
                />
              )}
            </button>
            <button
              onClick={() => handleRoleSwitch(UserRole.CHEF)}
              className={clsx(
                "flex-1 py-4 text-sm font-semibold flex items-center justify-center gap-2 transition-colors relative",
                activeRole === UserRole.CHEF 
                  ? "text-primary-600 dark:text-primary-400 bg-primary-50/50 dark:bg-gray-800" 
                  : "text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
              )}
            >
              <ChefHat className="w-5 h-5" />
              Chef
              {activeRole === UserRole.CHEF && (
                <motion.div 
                  layoutId="activeTab"
                  className="absolute bottom-0 left-0 right-0 h-1 bg-primary-600"
                />
              )}
            </button>
          </div>

          {/* Form Area */}
          <div className="p-8">
            <AnimatePresence mode='wait'>
              {activeRole === UserRole.STUDENT ? (
                <motion.div
                  key={isSignUp ? "signup" : "login"}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="space-y-6"
                >
                  <div className="space-y-1">
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                        {isSignUp ? "Create Account" : "Student Login"}
                    </h2>
                    <p className="text-sm text-gray-500">
                        {isSignUp ? "Enter details to register" : "Enter your credentials to order food"}
                    </p>
                  </div>

                  <div className="space-y-4">
                    {isSignUp && (
                         <Input
                         id="name"
                         label="Full Name"
                         placeholder="e.g. John Doe"
                         value={vm.student.name}
                         onChange={(e) => vm.student.setName(e.target.value)}
                         icon={<Type className="w-5 h-5" />}
                       />
                    )}
                    <Input
                      id="usn"
                      label="USN (University Seat Number)"
                      placeholder="e.g. U03ZX24....."
                      value={vm.student.usn}
                      onChange={(e) => vm.student.setUsn(e.target.value)}
                      icon={<UserIcon className="w-5 h-5" />}
                    />
                    
                    {/* Date Picker Input Trigger */}
                    <div onClick={() => setShowDatePicker(true)}>
                        <Input
                          id="dob"
                          type="text" 
                          label="Date of Birth"
                          placeholder="DD/MM/YYYY"
                          value={vm.student.dob}
                          readOnly
                          icon={<Calendar className="w-5 h-5 text-orange-500" />}
                          className="cursor-pointer !bg-white dark:!bg-gray-800"
                        />
                    </div>
                  </div>

                  <Button 
                    fullWidth 
                    onClick={isSignUp ? vm.student.signup : vm.student.login}
                    isLoading={vm.isLoading}
                  >
                    {isSignUp ? "Sign Up" : "Login as Student"}
                  </Button>
                  
                  <div className="pt-2 border-t border-gray-100 dark:border-gray-700 text-center">
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                        {isSignUp ? "Already have an account?" : "New here?"}
                        <button 
                            onClick={() => setIsSignUp(!isSignUp)}
                            className="ml-2 font-bold text-primary-600 hover:text-primary-700 hover:underline"
                        >
                            {isSignUp ? "Login" : "Create an account"}
                        </button>
                    </p>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="chef"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                   <div className="space-y-1">
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white">Chef Access</h2>
                    <p className="text-sm text-gray-500">Secure area for kitchen staff only.</p>
                  </div>

                  <div className="space-y-4">
                    <Input
                      id="code"
                      type="password"
                      label="Master Password"
                      placeholder="Enter access code"
                      value={vm.chef.code}
                      onChange={(e) => vm.chef.setCode(e.target.value)}
                      icon={<Lock className="w-5 h-5" />}
                    />
                  </div>

                  <Button 
                    fullWidth 
                    variant="secondary"
                    onClick={vm.chef.login}
                    isLoading={vm.isLoading}
                  >
                    Enter Kitchen
                  </Button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
        
        <p className="text-center mt-8 text-sm text-gray-500 dark:text-gray-500">
          &copy; {new Date().getFullYear()} Foodie clan. All rights reserved.
        </p>

        {/* Date Picker Modal */}
        <DatePickerModal 
            isOpen={showDatePicker} 
            onClose={() => setShowDatePicker(false)} 
            onConfirm={(date) => vm.student.setDob(date)}
            initialDate={vm.student.dob}
        />
      </div>
    </div>
  );
};