import { 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  updateDoc,
  serverTimestamp,
  query,
  where,
  getDocs 
} from 'firebase/firestore';
import { db } from './firebase';

// Collection references
export const COLLECTIONS = {
  DOCTORS: 'doctors'
};

// Check if phone number already exists
export const checkPhoneNumberExists = async (phoneNumber) => {
  try {
    console.log('TESTING MODE: Bypassing phone number check for:', phoneNumber);
    
    // For testing purposes, always return false (indicating phone number doesn't exist)
    // This allows registration with any phone number
    return false;
    
    /* Original code commented out for testing
    if (!db) {
      console.error('Firestore database not initialized');
      return false;
    }
    
    const doctorsRef = collection(db, COLLECTIONS.DOCTORS);
    const q = query(doctorsRef, where('phoneNumber', '==', phoneNumber));
    const querySnapshot = await getDocs(q);
    
    const exists = !querySnapshot.empty;
    console.log('Phone number exists:', exists);
    return exists;
    */
  } catch (error) {
    console.error('Error checking phone number:', error);
    console.error('Error details:', {
      code: error.code,
      message: error.message,
      stack: error.stack
    });
    return false;
  }
};

// Check if email already exists
export const checkEmailExists = async (email) => {
  try {
    console.log('TESTING MODE: Bypassing email availability check for:', email);
    
    // For testing purposes, always return false (indicating email doesn't exist)
    // This allows registration with any email
    return false;
    
    /* Original code commented out for testing
    if (!db) {
      console.error('Firestore database not initialized');
      return false;
    }

    const doctorsRef = collection(db, COLLECTIONS.DOCTORS);
    const q = query(doctorsRef, where('email', '==', email));
    
    const querySnapshot = await getDocs(q);
    const exists = !querySnapshot.empty;
    console.log('Email exists:', exists);
    return exists;
    */
  } catch (error) {
    console.error('Error checking email:', error);
    console.error('Error details:', {
      code: error.code,
      message: error.message,
      stack: error.stack
    });
    return false;
  }
};

// Create doctor profile in Firestore
export const createDoctorProfile = async (userId, profileData) => {
  try {
    const doctorRef = doc(db, COLLECTIONS.DOCTORS, userId);
    
    const doctorData = {
      // Authentication info
      uid: userId,
      email: profileData.email,
      phoneNumber: profileData.phoneNumber,
      
      // Personal Information
      doctorName: profileData.doctorName,
      dateOfBirth: profileData.dateOfBirth,
      age: parseInt(profileData.age),
      gender: profileData.gender,
      residentialAddress: profileData.residentialAddress,
      
      // Preferences
      preferredLanguage: profileData.preferredLanguage || 'en',
      
      // Onboarding info
      onboardingType: profileData.onboardingType || 'SELF',
      businessAssociateCode: profileData.businessAssociateCode || null,
      
      // Status
      isActive: true,
      isVerified: false,
      profileComplete: true,
      
      // Terms
      termsAccepted: profileData.termsAccepted || false,
      termsAcceptedAt: profileData.termsAccepted ? serverTimestamp() : null,
      
      // Timestamps
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      
      // Mini-website info
      miniWebsiteUrl: `https://exigent.com/doctor/${userId}`,
      qrCodeUrl: null
    };

    await setDoc(doctorRef, doctorData);
    return { success: true, doctorId: userId, data: doctorData };
  } catch (error) {
    console.error('Error creating doctor profile:', error);
    throw new Error('Failed to create doctor profile: ' + error.message);
  }
};

// Get doctor profile
export const getDoctorProfile = async (userId) => {
  try {
    const doctorRef = doc(db, COLLECTIONS.DOCTORS, userId);
    const docSnap = await getDoc(doctorRef);
    
    if (docSnap.exists()) {
      return { success: true, data: docSnap.data() };
    } else {
      return { success: false, error: 'Doctor profile not found' };
    }
  } catch (error) {
    console.error('Error getting doctor profile:', error);
    throw new Error('Failed to get doctor profile: ' + error.message);
  }
};

// Update doctor profile
export const updateDoctorProfile = async (userId, updateData) => {
  try {
    const doctorRef = doc(db, COLLECTIONS.DOCTORS, userId);
    
    const updates = {
      ...updateData,
      updatedAt: serverTimestamp()
    };
    
    await updateDoc(doctorRef, updates);
    return { success: true };
  } catch (error) {
    console.error('Error updating doctor profile:', error);
    throw new Error('Failed to update doctor profile: ' + error.message);
  }
};
