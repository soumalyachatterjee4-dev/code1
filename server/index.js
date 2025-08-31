const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const helmet = require('helmet');
require('dotenv').config();

const otpRouter = require('./api/otp');
const authRouter = require('./api/auth');
const recaptchaRouter = require('./api/recaptcha-verify');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
const ORIGINS = ['http://localhost:5173', 'http://127.0.0.1:5173'];
app.use(cors({ origin: ORIGINS, credentials: true }));
app.use(helmet({
  contentSecurityPolicy: {
    useDefaults: true,
    directives: {
      "default-src": ["'self'"],
      "script-src": ["'self'", "https://www.google.com", "https://www.gstatic.com"],
      "connect-src": ["'self'", "*.googleapis.com", "*.firebaseio.com", "*.googleusercontent.com"],
      "img-src": ["'self'", "data:", "blob:"],
      "style-src": ["'self'", "'unsafe-inline'"],
      "frame-src": ["https://www.google.com", "https://www.gstatic.com"],
    }
  },
  crossOriginEmbedderPolicy: false,
}));

app.use(express.json());
app.use(cookieParser());

// API Routes
app.use('/api/otp', otpRouter);
app.use('/api/auth', authRouter);
app.use('/api/recaptcha', recaptchaRouter);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ ok: true, message: 'Server is running' });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
  console.log(`OTP API available at http://localhost:${PORT}/api/otp`);
  if (!process.env.TWILIO_ACCOUNT_SID) {
    console.log('Running in DEV mode - OTPs will be logged to console');
  }
});

