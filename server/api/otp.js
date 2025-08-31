const express = require('express');
const crypto = require('crypto');

const router = express.Router();

// In-memory store for OTPs (use Redis in production)
const otpStore = new Map();

// Clean expired OTPs every minute
setInterval(() => {
  const now = Date.now();
  for (const [key, data] of otpStore.entries()) {
    if (data.expiresAt < now) {
      otpStore.delete(key);
    }
  }
}, 60000);

// Validate E.164-ish phone format
const isValidPhone = (phone) => {
  return /^\+\d{8,15}$/.test(phone);
};

// Generate random 6-digit code
const generateOtp = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// Generate random ID
const generateId = () => {
  return crypto.randomBytes(16).toString('hex');
};

// Simple SMS sender (dev): log the OTP and return true
const sendSms = async (phone, message) => {
  console.log(`(SMS) To: ${phone} — ${message}`);
  return true;
};

// POST /api/otp/send
router.post('/send', async (req, res) => {
  try {
    const { phone, recaptchaToken } = req.body;

    if (!phone || typeof phone !== 'string') {
      return res.status(400).json({ 
        ok: false, 
        error: 'Phone number is required' 
      });
    }

    if (!isValidPhone(phone)) {
      return res.status(400).json({ 
        ok: false, 
        error: 'Invalid phone number format' 
      });
    }
    
    // If reCAPTCHA is enabled and token is provided, verify it
    if (process.env.ENABLE_RECAPTCHA === 'true' && recaptchaToken) {
      try {
        const { createAssessment } = require('./recaptcha');
        const score = await createAssessment({
          token: recaptchaToken,
          recaptchaAction: 'send_otp'
        });
        
        if (score === null || score < 0.5) {
          return res.status(400).json({
            ok: false,
            error: 'reCAPTCHA verification failed'
          });
        }
      } catch (recaptchaError) {
        console.error('reCAPTCHA verification error:', recaptchaError);
        // Continue without reCAPTCHA verification in case of error
      }
    }

    const code = generateOtp();
    const otpId = generateId();
    const expiresAt = Date.now() + (5 * 60 * 1000); // 5 minutes

    // Store OTP
    otpStore.set(otpId, {
      phone,
      code,
      expiresAt,
      attempts: 0
    });

    const message = `Your verification code is: ${code}`;
    const smsSent = await sendSms(phone, message);

    if (!smsSent) {
      // DEV fallback - log to console
      console.log(`OTP for ${phone}:`, code);
      return res.json({ 
        ok: true, 
        otpId, 
        dev: true 
      });
    }

    res.json({ 
      ok: true, 
      otpId 
    });

  } catch (error) {
    console.error('Send OTP error:', error);
    res.status(500).json({ 
      ok: false, 
      error: 'Failed to send verification code' 
    });
  }
});

// POST /api/otp/verify
router.post('/verify', (req, res) => {
  try {
    const { otpId, code } = req.body;

    if (!otpId || !code) {
      return res.status(400).json({ 
        ok: false, 
        error: 'OTP ID and code are required' 
      });
    }

    const otpData = otpStore.get(otpId);

    if (!otpData) {
      return res.status(400).json({ 
        ok: false, 
        error: 'Invalid or expired code' 
      });
    }

    // Check expiration
    if (otpData.expiresAt < Date.now()) {
      otpStore.delete(otpId);
      return res.status(400).json({ 
        ok: false, 
        error: 'Code has expired' 
      });
    }

    // Increment attempts (prevent brute force)
    otpData.attempts++;
    if (otpData.attempts > 3) {
      otpStore.delete(otpId);
      return res.status(400).json({ 
        ok: false, 
        error: 'Too many attempts. Please request a new code.' 
      });
    }

    // Check code
    if (otpData.code !== code) {
      return res.status(400).json({ 
        ok: false, 
        error: 'Invalid code' 
      });
    }

    // Success - generate session token and cleanup
    const token = 'session_' + crypto.randomBytes(32).toString('hex');
    otpStore.delete(otpId);

    res.json({ 
      ok: true, 
      token 
    });

  } catch (error) {
    console.error('Verify OTP error:', error);
    res.status(500).json({ 
      ok: false, 
      error: 'Verification failed' 
    });
  }
});

module.exports = router;
