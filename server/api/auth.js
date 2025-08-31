const express = require('express');
const admin = require('firebase-admin');

const router = express.Router();

// Initialize Admin once
try {
  if (!admin.apps.length) {
    admin.initializeApp();
  }
} catch (_) {}

// Verify Firebase ID token and set secure session cookie
router.post('/firebase-login', async (req, res) => {
  try {
    const { idToken } = req.body || {};
    if (!idToken) {
      return res.status(400).json({ ok: false, error: 'idToken required' });
    }

    const decoded = await admin.auth().verifyIdToken(idToken);
    const isProd = process.env.NODE_ENV === 'production';

    res.cookie('session', idToken, {
      httpOnly: true,
      secure: isProd,
      sameSite: 'lax',
      path: '/',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return res.json({ ok: true, user: { uid: decoded.uid, provider: decoded.firebase?.sign_in_provider || 'firebase' } });
  } catch (err) {
    console.error('firebase-login error:', err?.message || err);
    return res.status(401).json({ ok: false, error: 'Invalid token' });
  }
});

module.exports = router;
