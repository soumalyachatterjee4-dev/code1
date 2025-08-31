# EXIGENT - Doctor's Personal e-Assistant

> **Professional medical practice management platform with smart microsite generation and multi-language support**

<div align="center">

![Version](https://img.shields.io/badge/version-0.0.0-blue.svg)
![React](https://img.shields.io/badge/React-19.1.1-61dafb.svg)
![Firebase](https://img.shields.io/badge/Firebase-12.1.0-orange.svg)
![PWA](https://img.shields.io/badge/PWA-Ready-green.svg)
![i18n](https://img.shields.io/badge/Languages-11-purple.svg)

</div>

## 🌟 **Key Features**

### 🎯 **Smart Microsite System**
- **Template-First Architecture**: Never shows 404 errors - generates professional profiles for any doctor ID
- **Dynamic QR Generation**: Real QR codes with sharing, download, and preview capabilities
- **Public Routes**: `/mini/:doctorId` accessible without authentication
- **Responsive Design**: Mobile-first approach with Tailwind CSS

### 🔐 **Firebase Authentication**
- **Phone Authentication**: SMS OTP with reCAPTCHA Enterprise
- **Persistent Sessions**: localStorage-based auth state management
- **Security Rules**: Granular Firestore access control

### 🌍 **Internationalization (i18n)**
- **11 Languages Supported**: English, Hindi, Bengali, Gujarati, Kannada, Tamil, Telugu, Marathi, Malayalam, Punjabi, Urdu
- **RTL Support**: Automatic text direction for Arabic scripts
- **Browser Detection**: Auto-detect user's preferred language

### 📱 **Progressive Web App (PWA)**
- **Offline Support**: Service worker with automatic updates
- **App-like Experience**: Installable on mobile and desktop
- **Optimized Performance**: Asset caching and lazy loading

### 📊 **Doctor Dashboard**
- **Analytics & Reports**: Patient demographics and clinic insights
- **Slot Management**: Time slot configuration and booking management
- **Notification System**: Real-time patient communication
- **Multi-clinic Support**: Manage multiple practice locations

## 🚀 **Quick Start**

### Prerequisites
- Node.js 18+ and npm
- Firebase project with Authentication and Firestore enabled
- Git

### 1. Clone & Install
```bash
git clone <your-repo-url>
cd code
npm install
```

### 2. Firebase Configuration
Create `.env.local` in the root directory:

```env
# Firebase Configuration
VITE_FB_API_KEY=your-api-key
VITE_FB_AUTH_DOMAIN=your-project-id.firebaseapp.com
VITE_FB_PROJECT_ID=your-project-id
VITE_FB_STORAGE_BUCKET=your-project-id.appspot.com
VITE_FB_MESSAGING_SENDER_ID=your-messaging-sender-id
VITE_FB_APP_ID=your-app-id
VITE_FB_MEASUREMENT_ID=your-measurement-id
```

### 3. Firebase Setup
```bash
# Install Firebase CLI
npm install -g firebase-tools

# Login and initialize
firebase login
firebase init

# Deploy Firestore rules
firebase deploy --only firestore:rules
```

### 4. Development
```bash
# Start development server
npm run dev

# Start on specific host (recommended)
npm run dev:127

# Build for production
npm run build

# Preview production build
npm run preview
```

## 📁 **Project Structure**

```
code/
├── public/                     # Static assets and PWA icons
│   ├── locales/               # Translation files (en, hi, bn, etc.)
│   ├── e-192x192.png         # PWA icons
│   └── offline.html          # Offline fallback page
├── src/
│   ├── components/           # Reusable UI components
│   │   ├── dashboard/        # Dashboard-specific components
│   │   ├── Hero.jsx         # Landing page hero
│   │   ├── Navbar.jsx       # Navigation component
│   │   └── ...              # Other UI components
│   ├── pages/               # Route components
│   │   ├── Landing.jsx      # Marketing landing page
│   │   ├── DoctorDashboard.jsx  # Main dashboard
│   │   ├── DoctorLogin.jsx  # Authentication page
│   │   ├── MiniWebsite.jsx  # Public microsite
│   │   └── ...              # Other pages
│   ├── lib/                 # Utilities and configurations
│   │   ├── firebase.js      # Firebase initialization
│   │   ├── firebaseAuth.js  # Authentication helpers
│   │   └── ...              # Other utilities
│   ├── i18n/               # Internationalization setup
│   ├── hooks/              # Custom React hooks
│   ├── assets/             # Images and static resources
│   ├── main.jsx            # Application entry point
│   └── MainRoutes.jsx      # Route definitions
├── server/                  # Express.js API server
│   ├── api/                # API endpoints
│   ├── index.js            # Server entry point
│   └── package.json        # Server dependencies
├── functions/              # Firebase Cloud Functions
├── firebase.json           # Firebase project configuration
├── firestore.rules        # Firestore security rules
└── ...                     # Configuration files
```

## 🔧 **Configuration Files**

### **Vite Configuration** (`vite.config.js`)
- PWA setup with auto-update
- Development server on 127.0.0.1:5173
- Asset optimization and chunking

### **Tailwind Configuration** (`tailwind.config.js`)
- Dark mode support
- Custom brand colors and spacing
- Responsive breakpoints

### **Firebase Configuration** (`firebase.json`)
- SPA routing with fallback to index.html
- Asset caching headers (1 year for immutable files)
- Firestore rules deployment

### **Firestore Security Rules** (`firestore.rules`)
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{db}/documents {
    match /doctors/{doctorId} {
      // Public read access only if microsite is enabled
      allow read: if resource.data.microsite.enabled == true;
      
      // Write access for authenticated doctors (their own profile)
      allow write: if request.auth != null 
        && request.auth.uid == resource.data.ownerUid;
      
      // Allow read for checking if email/phone exists
      allow read: if request.auth != null;
    }
  }
}
```

## 🎯 **Key Components**

### **MiniWebsite Component** (`src/pages/MiniWebsite.jsx`)
**Smart Template System:**
- Fetches real doctor data from Firestore
- Falls back to generated templates if no data exists
- Pre-built professional templates for demo purposes
- Hash-based deterministic profile generation

**Features:**
- QR code generation and sharing
- Contact integration (phone, WhatsApp)
- Google Maps integration
- Responsive design with skeleton loading

### **MiniWebsiteQR Component** (`src/components/dashboard/MiniWebsiteQR.jsx`)
**Dashboard QR Management:**
- Real-time QR code generation using qrcode library
- Live preview with device toggles (mobile/tablet/desktop)
- Share actions: copy, download PNG, WhatsApp, email
- Analytics placeholders for visit tracking

### **Doctor Dashboard** (`src/pages/DoctorDashboard.jsx`)
**Comprehensive Practice Management:**
- Multi-tab interface (Home, Analytics, Website, Bookings, etc.)
- Real-time notifications system
- Language switcher with 11 supported languages
- Plan usage tracking and upgrade flows

## 🌐 **Microsite URLs**

### **Public Access**
- **Real Doctor**: `https://your-domain.com/mini/{doctorId}` (when Firestore doc exists and `microsite.enabled: true`)
- **Template Demo**: `https://your-domain.com/mini/{any-doctor-id}` (automatic fallback)

### **Pre-built Templates**
- **Orthopedic Surgeon**: `https://your-domain.com/mini/doc123`
- **ENT Specialist**: `https://your-domain.com/mini/doc456`
- **Dynamic Template**: `https://your-domain.com/mini/{any-string}` (generates unique profile)

### **Sample Firestore Document**
```json
{
  "profile": {
    "name": "Dr. Rajesh Kumar",
    "degrees": "MBBS, MD",
    "speciality": "Orthopedic Surgeon",
    "city": "Mumbai",
    "photoUrl": "https://example.com/doctor-photo.jpg"
  },
  "clinic": {
    "name": "Kumar Orthopedic Clinic",
    "address": "123 Medical Street, Mumbai - 400058",
    "mapLink": "https://maps.google.com/?q=Kumar+Clinic+Mumbai",
    "timings": [
      { "label": "Mon - Fri", "slot": "9:00 AM - 1:00 PM" },
      { "label": "Sat", "slot": "9:00 AM - 12:00 PM" }
    ],
    "services": [
      "Joint Replacement Surgery",
      "Sports Injury Treatment",
      "Fracture Treatment"
    ]
  },
  "contact": {
    "phone": "+919876543210",
    "whatsapp": "9876543210"
  },
  "microsite": {
    "enabled": true,
    "bookingUrl": "/book/doc123"
  },
  "ownerUid": "firebase-auth-uid"
}
```

## 🚀 **Deployment**

### **Firebase Hosting** (Recommended)
```bash
# Build the project
npm run build

# Deploy to Firebase
firebase deploy --only hosting

# Deploy with Firestore rules
firebase deploy --only hosting,firestore:rules
```

### **Vercel Deployment**
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

### **Netlify Deployment**
1. Connect your Git repository
2. Set build command: `npm run build`
3. Set publish directory: `dist`
4. Add environment variables in Netlify dashboard

## 📱 **PWA Installation**

### **Features**
- **Offline Support**: Works without internet connection
- **Auto-Updates**: Background service worker updates
- **App-like Experience**: Fullscreen mode on mobile
- **Push Notifications**: Ready for patient reminders (when implemented)

### **Installation**
- **Mobile**: Add to Home Screen prompt
- **Desktop**: Install app button in browser address bar
- **Custom Install**: Use the built-in PWA install prompt

## 🌍 **Internationalization**

### **Adding New Languages**
1. Add language code to `src/i18n/index.js` supportedLngs array
2. Create translation file: `public/locales/{lang}/common.json`
3. Add language option to `src/components/LanguageSelector.jsx`
4. Test RTL support if applicable

### **Translation Keys**
Common patterns:
- `menu.*` - Navigation menu items
- `dashboard.*` - Dashboard-specific terms
- `auth.*` - Authentication flows
- `common.*` - Shared UI elements

## 📊 **Analytics & Monitoring**

### **Built-in Analytics**
- Firebase Analytics integration (production only)
- PWA usage tracking
- Error boundary logging

### **Metrics Tracked**
- Page views and user sessions
- PWA installation rates
- Authentication conversion
- Microsite QR scan rates (ready for implementation)

## 🔒 **Security**

### **Authentication Security**
- Firebase phone verification with reCAPTCHA
- JWT token-based session management
- Automatic token refresh

### **Data Security**
- Firestore security rules
- HTTPS enforcement
- XSS protection via React
- CSRF protection via Firebase

### **Privacy**
- GDPR compliant data handling
- User consent management
- Data export capabilities

## 🛠️ **Development**

### **Code Quality**
- ESLint configuration with React rules
- Prettier formatting (auto-configured)
- Husky pre-commit hooks (ready to add)

### **Testing** (Ready to implement)
- Jest unit testing setup
- React Testing Library
- Cypress e2e testing
- Firebase emulator testing

### **Performance**
- Vite build optimization
- Code splitting and lazy loading
- Image optimization
- Service worker caching

## 📦 **Dependencies**

### **Core**
- **React 19.1.1** - UI framework
- **Vite 7.1.2** - Build tool and dev server
- **Firebase 12.1.0** - Backend services
- **React Router DOM 7.8.1** - Client-side routing

### **UI & Styling**
- **Tailwind CSS 4.1.12** - Utility-first CSS framework
- **Lucide React 0.541.0** - Icon library
- **Framer Motion 12.23.12** - Animation library

### **Features**
- **i18next 25.4.2** - Internationalization
- **QRCode 1.5.4** - QR code generation
- **Recharts 3.1.2** - Data visualization

### **PWA**
- **Vite PWA Plugin 1.0.3** - Progressive web app features
- **Workbox** - Service worker management

## 🤝 **Contributing**

### **Development Workflow**
1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

### **Code Standards**
- Follow ESLint rules
- Use semantic commit messages
- Add JSDoc comments for complex functions
- Test on multiple devices and browsers

## 📄 **License**

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 **Support**

### **Common Issues**

**reCAPTCHA not working:**
- Ensure domain is added in Firebase Console
- Check that reCAPTCHA container exists in DOM
- Verify site key in Firebase configuration

**Build failures:**
- Clear node_modules and reinstall: `rm -rf node_modules package-lock.json && npm install`
- Check for conflicting environment variables
- Ensure all required environment variables are set

**PWA not updating:**
- Hard refresh the browser (Ctrl+Shift+R)
- Clear browser cache and service worker
- Check network tab for update failures

### **Getting Help**
- Create an issue in the repository
- Check Firebase documentation for service-specific issues
- Review Vite documentation for build issues

---

<div align="center">

**Built with ❤️ for modern medical practices**

[Demo](https://your-demo-url.com) • [Docs](https://your-docs-url.com) • [Support](mailto:support@example.com)

</div>

2. The Firebase reCAPTCHA container must be visible (not `display: none` or `visibility: hidden`) for the verification to work properly.

3. We've added specific CSS in `src/index.css` to ensure the reCAPTCHA badge is visible and properly positioned.

4. The implementation handles both input validation and error cases from Firebase.

## Testing in Development

For testing during development:

1. Firebase Phone Authentication works in localhost development environments
2. You can use test phone numbers in the Firebase console for development
3. Make sure to add your app to the allowed domains in Firebase Authentication settings

## Production Deployment

Before deploying to production:

1. Add your production domain to the Firebase Authentication authorized domains
2. Ensure your Firebase project billing is set up for production traffic
3. Test the authentication flow thoroughly in a staging environment

## Troubleshooting

- If you encounter "reCAPTCHA verification failed" errors, make sure the reCAPTCHA container is visible and not hidden by CSS.
- If OTP is not being received, check that you've enabled Phone Authentication in Firebase Console.
- For international phone numbers, ensure the proper E.164 format (+[country code][number])

### Common Error Messages

- `auth/too-many-requests`: You've hit a rate limit. Wait or try a different phone.
- `auth/captcha-check-failed`: reCAPTCHA verification failed
- `auth/invalid-app-credential`: Domain verification issue (see below)
- `auth/network-request-failed`: Network connectivity issues

### Fixing auth/invalid-app-credential Error

The `auth/invalid-app-credential` error occurs when Firebase cannot verify that your app is authorized to use Phone Authentication. To fix this:

1. **Add Your Domain to Firebase Console**:
   - Go to the [Firebase Console](https://console.firebase.google.com/)
   - Select your project > Authentication > Settings > Authorized domains
   - Add your domain (including both `localhost` and `127.0.0.1` for development)
   - **Important:** Use `127.0.0.1` instead of `localhost` during development for better compatibility

2. **Verify reCAPTCHA Setup**:
   - Make sure the reCAPTCHA container exists and is visible
   - Add `?debug=true` to your URL to use the built-in debugging panel
   - Check browser console for detailed error messages

3. **Test with Test Phone Numbers**:
   - For development, use Firebase test phone numbers (e.g., +1 650-555-3434)
   - Verification code will always be 123456 for test numbers

4. **Check API Key Restrictions**:
   - If you've set up API key restrictions in Google Cloud Console, ensure that `identitytoolkit.googleapis.com` is allowed
