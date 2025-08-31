import { RecaptchaVerifier, signInWithPhoneNumber } from "firebase/auth";
import { auth } from "./firebase";

// IMPORTANT: This is a module-level verifier that acts as a singleton
let globalVerifier = null;
let isCreatingVerifier = false;
let verifierPromise = null;
let verifierLastUsed = 0;

export function toE164(raw) {
  const s = String(raw||"").replace(/\s+/g,"");
  if (/^\+[1-9]\d{7,14}$/.test(s)) return s;
  if (/^\d{10}$/.test(s)) return `+91${s}`;  // adapt if not India
  return null;
}

// Ensure the recaptcha container exists
function ensureRecaptchaContainer() {
  if (!document.getElementById('recaptcha-container')) {
    const el = document.createElement('div');
    el.id = 'recaptcha-container';
    document.body.appendChild(el);
  }
}

// Create a new reCAPTCHA verifier
async function createVerifier() {
  if (isCreatingVerifier) {
    return verifierPromise;
  }
  
  isCreatingVerifier = true;
  verifierPromise = (async () => {
    try {
      // Ensure we have the container
      ensureRecaptchaContainer();
      
      // Clean up any previous verifier
      if (globalVerifier) {
        try {
          await globalVerifier.clear();
          console.log("Cleared previous reCAPTCHA verifier");
        } catch (e) {
          console.warn("Error clearing reCAPTCHA:", e);
        }
        globalVerifier = null;
      }
      
      // Wait a moment for cleanup to complete
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Create new verifier with explicit configuration
      globalVerifier = new RecaptchaVerifier(auth, "recaptcha-container", {
        size: "invisible",
        callback: () => {
          console.log("reCAPTCHA solved successfully");
        },
        "expired-callback": () => {
          console.log("reCAPTCHA expired");
          // Don't set to null here, as it may cause issues
        }
      });
      
      // Render the verifier
      await globalVerifier.render();
      console.log("reCAPTCHA rendered successfully");
      verifierLastUsed = Date.now();
      
      return globalVerifier;
    } catch (error) {
      console.error("Error creating reCAPTCHA verifier:", error);
      globalVerifier = null;
      throw error;
    } finally {
      isCreatingVerifier = false;
    }
  })();
  
  return verifierPromise;
}

// Get a verifier, creating if necessary
async function getVerifier() {
  try {
    // Use existing if it's recent
    if (globalVerifier && Date.now() - verifierLastUsed < 30000) { // 30 seconds
      verifierLastUsed = Date.now();
      return globalVerifier;
    }
    
    return await createVerifier();
  } catch (error) {
    console.error("Failed to get verifier:", error);
    throw new Error("Could not initialize security verification. Please refresh the page.");
  }
}

export async function sendOtpSafe(rawPhone, recaptchaToken = null) {
  const phone = toE164(rawPhone);
  if (!phone) throw new Error("INVALID_PHONE_NUMBER");
  
  // Maximum retry attempts
  const MAX_RETRIES = 2;
  
  // Try to send OTP with retries
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      if (attempt > 0) {
        console.log(`Retry attempt ${attempt} for phone ${phone.substr(0, 4)}...`);
        // Wait before retrying
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
      
      // Get a fresh verifier for each attempt
      const verifier = await createVerifier();
      
      // Attempt to sign in
      const confirmationResult = await signInWithPhoneNumber(auth, phone, verifier);
      console.log("OTP sent successfully");
      
      return { confirmationResult };
    } catch (error) {
      console.error(`Phone auth error (attempt ${attempt + 1}/${MAX_RETRIES + 1}):`, error?.code || error);
      
      // On last attempt, propagate the error
      if (attempt === MAX_RETRIES) {
        // Transform error into user-friendly messages
        if (error?.code === "auth/too-many-requests") {
          throw new Error("Too many attempts. Please try again later or use a different phone number.");
        } else if (error?.code === "auth/captcha-check-failed") {
          throw new Error("Security verification failed. Please refresh the page and try again.");
        } else if (error?.code === "auth/invalid-phone-number") {
          throw new Error("The phone number is invalid. Please check and try again.");
        } else if (error?.code === "auth/invalid-app-credential") {
          throw new Error("App verification failed. Please refresh the page and try again.");
        } else if (error?.message?.includes("removed")) {
          throw new Error("Security check failed. Please refresh the page completely and try again.");
        } else {
          throw error; // Pass through other errors
        }
      }
      
      // For specific errors, don't retry
      if (error?.code === "auth/invalid-phone-number") {
        throw new Error("The phone number is invalid. Please check and try again.");
      }
      
      // For other errors, continue to retry
    }
  }
}
