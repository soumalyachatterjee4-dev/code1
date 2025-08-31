// Example of integrating reCAPTCHA Enterprise with an authentication endpoint

const express = require('express');
const { createAssessment } = require('./recaptcha');
const router = express.Router();

// Authentication with reCAPTCHA Enterprise protection
router.post('/login', async (req, res) => {
  try {
    const { username, password, recaptchaToken } = req.body;
    
    // Basic validation
    if (!username || !password) {
      return res.status(400).json({
        ok: false,
        error: 'Username and password are required'
      });
    }
    
    // Verify reCAPTCHA token
    if (!recaptchaToken) {
      return res.status(400).json({
        ok: false,
        error: 'reCAPTCHA verification required'
      });
    }
    
    // Verify token with reCAPTCHA Enterprise
    const score = await createAssessment({
      token: recaptchaToken,
      recaptchaAction: 'login'
    });
    
    // Handle invalid or low-scoring tokens
    if (score === null) {
      return res.status(400).json({
        ok: false,
        error: 'Invalid reCAPTCHA token'
      });
    }
    
    if (score < 0.5) {
      console.warn(`Suspicious login attempt for user ${username}, reCAPTCHA score: ${score}`);
      return res.status(400).json({
        ok: false,
        error: 'Additional verification required',
        requiresAdditionalVerification: true
      });
    }
    
    // At this point, the reCAPTCHA verification passed
    // Continue with your authentication logic...
    
    // For this example, we're just returning success
    res.json({
      ok: true,
      message: 'Authentication successful',
      recaptchaScore: score,
      // Include authentication token, user details, etc.
    });
    
  } catch (error) {
    console.error('Authentication error:', error);
    res.status(500).json({
      ok: false,
      error: 'Authentication failed'
    });
  }
});

module.exports = router;
