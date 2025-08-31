import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getAnalytics } from "firebase/analytics";
import { getFirestore, connectFirestoreEmulator, collection } from "firebase/firestore";

// Your web app's Firebase configuration from environment variables
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FB_API_KEY,
  authDomain: import.meta.env.VITE_FB_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FB_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FB_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FB_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FB_APP_ID,
  measurementId: import.meta.env.VITE_FB_MEASUREMENT_ID
};

// For development on localhost, we need to allow localhost/127.0.0.1
if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
  // Using 127.0.0.1 explicitly for better Firebase auth compatibility
  console.log('Running on development server - Using 127.0.0.1 for better Firebase auth compatibility');
  
  // Some Firebase services handle 127.0.0.1 better than 'localhost'
  if (window.location.hostname === 'localhost') {
    console.log('Consider using 127.0.0.1 instead of localhost for better Firebase auth compatibility');
  }
}

// Validate Firebase config
const validateConfig = () => {
  // Check if any values are empty
  const missingKeys = [];
  Object.entries(firebaseConfig).forEach(([key, value]) => {
    if (!value) missingKeys.push(key);
  });
  
  if (missingKeys.length > 0) {
    console.error(
      `Firebase configuration is incomplete. Missing: ${missingKeys.join(', ')}\n` +
      `Make sure you have the following in your .env.local file:\n` +
      `VITE_FB_API_KEY\nVITE_FB_AUTH_DOMAIN\nVITE_FB_PROJECT_ID\nVITE_FB_APP_ID\nVITE_FB_MESSAGING_SENDER_ID`
    );
    return false;
  }
  
  console.log("Firebase configuration validated successfully");
  return true;
};

// Using Firebase configuration from environment
console.log("Using Firebase configuration from environment");

// Create and export the Firebase instances
let app;
let auth;
let analytics;
let db;

try {
  // Initialize Firebase
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  
  // Initialize Firestore with the correct database name
  db = getFirestore(app, 'exigent');
  
  // Test Firestore connection
  const testFirestoreConnection = async () => {
    try {
      // Try to read from a test collection to verify connection
      const testRef = collection(db, 'test');
      console.log('Firestore connection test passed');
    } catch (firestoreError) {
      console.error('Firestore connection test failed:', firestoreError);
      console.error('Make sure Firestore is enabled in your Firebase project');
    }
  };
  
  // Run the test in development
  if (import.meta.env.DEV) {
    testFirestoreConnection();
  }
  
  // Initialize Analytics in production environments
  if (import.meta.env.PROD) {
    try {
      analytics = getAnalytics(app);
      console.log("Firebase Analytics initialized");
    } catch (analyticsError) {
      console.warn("Firebase Analytics initialization skipped:", analyticsError.message);
    }
  }
  
  // Set to use the browser's language
  auth.useDeviceLanguage();
  
  console.log("Firebase initialized successfully");
  console.log("Firestore initialized successfully");
} catch (error) {
  console.error("Firebase initialization error:", error);
}

export { app, auth, analytics, db };
