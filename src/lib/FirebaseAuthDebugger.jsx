import { useState, useEffect } from 'react';
import { auth } from './firebase';

/**
 * A helper component that displays debugging information for Firebase authentication
 * Only shown when the debug mode is enabled (e.g., with URL parameter ?debug=true)
 */
export function FirebaseAuthDebugger() {
  const [isVisible, setIsVisible] = useState(false);
  const [debugInfo, setDebugInfo] = useState({
    domain: '',
    url: '',
    authDomain: '',
    apiKey: '',
    projectId: '',
    recaptchaContainerExists: false,
    recaptchaContainerStyles: {},
    apiOrigin: ''
  });
  
  useEffect(() => {
    // Check if debug mode is enabled
    const urlParams = new URLSearchParams(window.location.search);
    const debug = urlParams.get('debug') === 'true';
    
    if (!debug) return;
    
    // Gather debug information
    const gatherDebugInfo = () => {
      try {
        // Get Firebase config and domain info
        const config = auth?.app?.options || {};
        const domain = window.location.hostname;
        const url = window.location.href;
        
        // Check reCAPTCHA container
        const container = document.getElementById('recaptcha-container');
        const recaptchaContainerExists = !!container;
        const recaptchaContainerStyles = recaptchaContainerExists 
          ? {
              position: window.getComputedStyle(container).position,
              display: window.getComputedStyle(container).display,
              visibility: window.getComputedStyle(container).visibility,
              zIndex: window.getComputedStyle(container).zIndex
            }
          : {};
        
        // Update state
        setDebugInfo({
          domain,
          url,
          authDomain: config.authDomain || 'Not found',
          apiKey: config.apiKey?.substr(0, 8) + '...' || 'Not found', // Show only first 8 chars for security
          projectId: config.projectId || 'Not found',
          recaptchaContainerExists,
          recaptchaContainerStyles,
          apiOrigin: 'https://identitytoolkit.googleapis.com'
        });
        
        setIsVisible(true);
      } catch (error) {
        console.error('Error gathering debug info:', error);
      }
    };
    
    gatherDebugInfo();
  }, []);
  
  if (!isVisible) return null;
  
  return (
    <div 
      style={{
        position: 'fixed',
        bottom: '100px',
        right: '20px',
        backgroundColor: '#2a2a2a',
        border: '1px solid #444',
        borderRadius: '8px',
        padding: '16px',
        color: '#fff',
        fontSize: '14px',
        zIndex: '99999',
        maxWidth: '400px',
        boxShadow: '0 4px 12px rgba(0,0,0,0.3)'
      }}
    >
      <div style={{ marginBottom: '8px', fontWeight: 'bold', fontSize: '16px' }}>
        Firebase Auth Debug
        <button 
          onClick={() => setIsVisible(false)}
          style={{
            float: 'right',
            background: 'none',
            border: 'none',
            color: '#999',
            fontSize: '16px',
            cursor: 'pointer'
          }}
        >
          ×
        </button>
      </div>
      
      <div style={{ marginBottom: '16px' }}>
        <h4 style={{ margin: '8px 0', color: '#0af' }}>Domain Info:</h4>
        <div>Current domain: <code>{debugInfo.domain}</code></div>
        <div>Auth domain: <code>{debugInfo.authDomain}</code></div>
        <div>
          {debugInfo.domain === debugInfo.authDomain || 
           debugInfo.domain === 'localhost' || 
           debugInfo.domain === '127.0.0.1' ? 
            <span style={{ color: '#4c4' }}>✓ Domain match</span> : 
            <span style={{ color: '#f44' }}>✗ Domain mismatch</span>}
        </div>
        {debugInfo.domain === 'localhost' && (
          <div style={{ color: '#fc2', marginTop: '4px', fontSize: '12px' }}>
            ⚠️ For better Firebase auth compatibility, use 127.0.0.1 instead of localhost
          </div>
        )}
      </div>
      
      <div style={{ marginBottom: '16px' }}>
        <h4 style={{ margin: '8px 0', color: '#0af' }}>Firebase Config:</h4>
        <div>API Key: <code>{debugInfo.apiKey}</code></div>
        <div>Project ID: <code>{debugInfo.projectId}</code></div>
      </div>
      
      <div style={{ marginBottom: '16px' }}>
        <h4 style={{ margin: '8px 0', color: '#0af' }}>reCAPTCHA Container:</h4>
        <div>
          {debugInfo.recaptchaContainerExists ? 
            <span style={{ color: '#4c4' }}>✓ Container exists</span> : 
            <span style={{ color: '#f44' }}>✗ Container missing</span>}
        </div>
        {debugInfo.recaptchaContainerExists && (
          <div style={{ fontSize: '13px', marginTop: '8px' }}>
            <div>Position: <code>{debugInfo.recaptchaContainerStyles.position}</code></div>
            <div>Display: <code>{debugInfo.recaptchaContainerStyles.display}</code></div>
            <div>Visibility: <code>{debugInfo.recaptchaContainerStyles.visibility}</code></div>
            <div>Z-index: <code>{debugInfo.recaptchaContainerStyles.zIndex}</code></div>
          </div>
        )}
      </div>
      
      <div style={{ fontSize: '12px', color: '#999', marginTop: '16px' }}>
        Add <code>?debug=true</code> to URL to show this panel
      </div>
    </div>
  );
}
