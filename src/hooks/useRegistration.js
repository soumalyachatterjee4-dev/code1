import { useState, useCallback } from 'react';
import { createUserAccount } from '../lib/firebaseAuth';
import { 
  createDoctorProfile, 
  checkEmailExists,
  checkPhoneNumberExists 
} from '../lib/firestore';

export const useRegistration = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const completeRegistration = useCallback(async (formData) => {
    setIsLoading(true);
    setError(null);

    try {
      // Step 1: Validate email availability
      console.log('Checking email availability:', formData.email);
      const emailExists = await checkEmailExists(formData.email);
      if (emailExists) {
        throw new Error('Email is already registered');
      }

      // Step 2: Validate phone availability
      console.log('Checking phone availability:', formData.phoneNumber);
      const phoneExists = await checkPhoneNumberExists(formData.phoneNumber);
      if (phoneExists) {
        throw new Error('Phone number is already registered');
      }

      // Step 3: Create Firebase Auth account
      console.log('Creating Firebase Auth account...');
      const user = await createUserAccount(formData.email, formData.password);
      console.log('Firebase Auth account created:', user.uid);

      // Step 4: Create doctor profile in Firestore
      console.log('Creating Firestore profile...');
      const profileResult = await createDoctorProfile(user.uid, formData);
      console.log('Firestore profile created successfully');

      return {
        success: true,
        user,
        profile: profileResult.data
      };

    } catch (error) {
      console.error('Registration error:', error);
      setError(error.message);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    completeRegistration,
    isLoading,
    error,
    clearError
  };
};
