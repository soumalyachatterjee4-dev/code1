import { useState, useEffect } from 'react';
import { app, auth } from './firebase';

/**
 * This component ensures Firebase is properly initialized before rendering the app
 * It handles loading states and errors during initialization
 */
export function FirebaseInitializer({ children }) {
  const [initState, setInitState] = useState({
    initialized: false,
    error: null,
    loading: true
  });

  useEffect(() => {
    // Check if Firebase is initialized
    const checkInitialization = async () => {
      try {
        // If auth is undefined, Firebase failed to initialize
        if (!auth) {
          throw new Error('Firebase authentication is not available');
        }
        
        // Wait a moment to make sure everything is loaded
        await new Promise(resolve => setTimeout(resolve, 500));
        
        setInitState({
          initialized: true,
          error: null,
          loading: false
        });
        
        console.log('Firebase initialization confirmed');
      } catch (error) {
        console.error('Firebase initialization check failed:', error);
        setInitState({
          initialized: false,
          error: error.message,
          loading: false
        });
      }
    };
    
    checkInitialization();
  }, []);
  
  // Show loading state
  if (initState.loading) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
        <div className="bg-zinc-900 p-6 rounded-lg shadow-xl text-white text-center">
          <div className="w-12 h-12 border-4 border-t-blue-500 border-zinc-700 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-xl font-medium">Initializing...</p>
          <p className="text-sm text-zinc-400 mt-2">Setting up secure connection</p>
        </div>
      </div>
    );
  }
  
  // Show error state
  if (initState.error) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
        <div className="bg-zinc-900 p-6 rounded-lg shadow-xl text-white text-center max-w-md">
          <div className="w-16 h-16 rounded-full bg-red-500/20 flex items-center justify-center mx-auto mb-4">
            <span className="text-3xl text-red-500">!</span>
          </div>
          <h3 className="text-xl font-medium mb-2">Initialization Error</h3>
          <p className="text-zinc-300 mb-4">{initState.error}</p>
          <p className="text-sm text-zinc-400 mb-4">Please refresh the page or try again later</p>
          <button 
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded text-white"
          >
            Refresh Page
          </button>
        </div>
      </div>
    );
  }
  
  // If initialized correctly, render children
  return children;
}
