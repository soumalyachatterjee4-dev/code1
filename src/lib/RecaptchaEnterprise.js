// RecaptchaEnterprise.js - Client-side helper for reCAPTCHA Enterprise
const SITE_KEY = import.meta.env.VITE_RECAPTCHA_SITE_KEY;
if (!SITE_KEY) {
  throw new Error("VITE_RECAPTCHA_SITE_KEY is missing");
}
export function getSiteKey() { return SITE_KEY; }

// Load the reCAPTCHA Enterprise script dynamically
const loadRecaptchaEnterprise = (siteKey) => {
  if (window.grecaptcha) {
    return Promise.resolve();
  }

  return new Promise((resolve, reject) => {
    // Check if the script is already being loaded
    if (document.querySelector('script#recaptcha-enterprise')) {
      const checkLoaded = setInterval(() => {
        if (window.grecaptcha) {
          clearInterval(checkLoaded);
          resolve();
        }
      }, 100);
      return;
    }

    const script = document.createElement('script');
    script.id = 'recaptcha-enterprise';
    script.src = `https://www.google.com/recaptcha/enterprise.js?render=${siteKey}`;
    script.async = true;
    script.defer = true;
    
    script.onload = () => {
      window.grecaptcha.enterprise.ready(() => {
        resolve();
      });
    };
    
    script.onerror = (error) => {
      reject(new Error('Failed to load reCAPTCHA Enterprise script'));
    };
    
    document.head.appendChild(script);
  });
};

// Get a token for the specified action
export const getRecaptchaToken = async (action = 'default_action') => {
  const siteKey = SITE_KEY;
  try {
    await loadRecaptchaEnterprise(siteKey);
    
    const token = await window.grecaptcha.enterprise.execute(siteKey, {
      action: action
    });
    
    return token;
  } catch (error) {
    console.error('Error getting reCAPTCHA token:', error);
    return null;
  }
};

// Verify a token with your backend
export const verifyRecaptchaToken = async (token, action = 'default_action') => {
  try {
    const API_BASE = import.meta.env.VITE_API_BASE || '/api';
    const response = await fetch(`${API_BASE}/recaptcha/verify`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ token, action })
    });
    
    return await response.json();
  } catch (error) {
    console.error('Error verifying reCAPTCHA token:', error);
    return { ok: false, error: 'Failed to verify token' };
  }
};

export default {
  getRecaptchaToken,
  verifyRecaptchaToken
};
