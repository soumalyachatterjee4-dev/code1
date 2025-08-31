const express = require('express');
const { createAssessment } = require('./recaptcha');

const router = express.Router();

// POST /api/recaptcha/verify
router.post('/verify', async (req, res) => {
  try {
    const { token, action } = req.body;
    
    if (!token) {
      return res.status(400).json({
        ok: false,
        error: 'reCAPTCHA token is required'
      });
    }

    const score = await createAssessment({
      token,
      recaptchaAction: action || 'default_action'
    });

    if (score === null) {
      return res.status(400).json({
        ok: false,
        error: 'Invalid reCAPTCHA token'
      });
    }

    // Score threshold can be adjusted based on your security requirements
    const isHuman = score > 0.5;

    res.json({
      ok: true,
      score,
      isHuman
    });

  } catch (error) {
    console.error('reCAPTCHA verification error:', error);
    res.status(500).json({
      ok: false,
      error: 'reCAPTCHA verification failed'
    });
  }
});

module.exports = router;
