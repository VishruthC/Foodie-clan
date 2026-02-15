import React, { useState } from 'react';
import { authenticateStudent, authenticateChef, registerStudent } from '../services/authService';
import { User } from '../types';
import toast from 'react-hot-toast';

export const useAuthViewModel = (onLoginSuccess: (user: User) => void) => {
  const [isLoading, setIsLoading] = useState(false);
  
  // Student State
  const [name, setName] = useState('');
  const [usn, setUsn] = useState('');
  const [dob, setDob] = useState('');
  
  // Chef State
  const [chefCode, setChefCode] = useState('');

  // Date Formatter: DD/MM/YYYY
  // Accepts either an event (typing) or a string (from date picker)
  const handleDobChange = (eOrString: React.ChangeEvent<HTMLInputElement> | string) => {
    // Case 1: Direct string from Date Picker
    if (typeof eOrString === 'string') {
        setDob(eOrString);
        return;
    }

    // Case 2: Typing event
    let val = eOrString.target.value.replace(/\D/g, ''); // Remove non-digits
    if (val.length > 8) val = val.substring(0, 8); // Max 8 digits (DDMMYYYY)

    let formatted = val;
    if (val.length > 4) {
        formatted = val.substring(0, 2) + '/' + val.substring(2, 4) + '/' + val.substring(4);
    } else if (val.length > 2) {
        formatted = val.substring(0, 2) + '/' + val.substring(2);
    }
    setDob(formatted);
  };

  const loginStudent = async () => {
    if (!usn || !dob) {
      toast.error("Please enter both USN and DOB");
      return;
    }

    setIsLoading(true);
    try {
      const user = await authenticateStudent(usn, dob);
      toast.success(`Welcome back, ${user.name}!`);
      onLoginSuccess(user);
    } catch (error: any) {
      toast.error(error.message || "Login failed");
    } finally {
      setIsLoading(false);
    }
  };

  const signupStudent = async () => {
    if (!name || !usn || !dob) {
      toast.error("Please fill in all fields");
      return;
    }

    // Basic Validation: DD/MM/YYYY is 10 chars
    if (dob.length !== 10) {
        toast.error("Enter valid DOB (DD/MM/YYYY)");
        return;
    }

    setIsLoading(true);
    try {
      const user = await registerStudent(name, usn, dob);
      toast.success(`Account created! Welcome, ${user.name}!`);
      onLoginSuccess(user);
    } catch (error: any) {
      toast.error(error.message || "Signup failed");
    } finally {
      setIsLoading(false);
    }
  };

  const loginChef = async () => {
    if (!chefCode) {
      toast.error("Please enter Master Password");
      return;
    }

    setIsLoading(true);
    try {
      const user = await authenticateChef(chefCode);
      toast.success("Chef Access Granted");
      onLoginSuccess(user);
    } catch (error: any) {
      toast.error(error.message || "Access Denied");
    } finally {
      setIsLoading(false);
    }
  };

  return {
    isLoading,
    student: {
      name,
      setName,
      usn,
      setUsn,
      dob,
      setDob: handleDobChange, // Expose the formatter
      login: loginStudent,
      signup: signupStudent
    },
    chef: {
      code: chefCode,
      setCode: setChefCode,
      login: loginChef
    }
  };
};