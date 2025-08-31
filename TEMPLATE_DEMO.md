# Dynamic Microsite Templates

Your microsite now works as a dynamic template! Visit these URLs to see different demo profiles:

## 🎭 Demo URLs (Template Data)

### Pre-built Templates:
- **Orthopedic Surgeon**: http://127.0.0.1:5173/mini/doc123
- **ENT Specialist**: http://127.0.0.1:5173/mini/doc456

### Dynamic Templates (Auto-generated):
- http://127.0.0.1:5173/mini/dr-amit-12345
- http://127.0.0.1:5173/mini/cardiologist-mumbai
- http://127.0.0.1:5173/mini/pediatrician-delhi
- http://127.0.0.1:5173/mini/dermatologist-bangalore
- http://127.0.0.1:5173/mini/neurologist-chennai
- http://127.0.0.1:5173/mini/your-custom-id

## 🔄 How It Works:

### 1. **Firestore Document Exists** ✅
- Loads real doctor data
- Shows actual profile, clinic, timings
- No demo banner

### 2. **No Document Found** 🎭
- Falls back to template data
- Shows demo banner
- Generates profile based on doctorId

### 3. **Microsite Disabled** 🎭
- Falls back to template data
- Shows demo banner
- Allows preview of potential microsite

## 🎨 Template Features:

- **Smart Name Generation**: Based on doctorId hash
- **Realistic Profiles**: Different specialities and cities
- **Professional Photos**: Unsplash images for pre-built templates
- **Dynamic Services**: Relevant to each speciality
- **Working QR Codes**: Point to correct URLs
- **Mobile Responsive**: Works on all devices
- **SEO Friendly**: Proper meta tags and structure

## 🚀 Real Doctor Setup:

When a doctor signs up and creates their Firestore document:

```json
{
  "profile": { "name": "Dr. Real Name", ... },
  "clinic": { "name": "Real Clinic", ... },
  "microsite": { "enabled": true },
  "ownerUid": "real-auth-uid"
}
```

The microsite will:
- ✅ Show real data (no demo banner)
- ✅ Allow customization via dashboard
- ✅ Enable/disable via `microsite.enabled`
- ✅ Secure via Firestore rules

## 📱 Share & Test:

1. **Copy any URL** and share with friends
2. **Scan QR codes** from the pages
3. **Test responsive design** on mobile
4. **Check different doctor IDs** for variety

Your microsite is now **production-ready** with smart fallbacks! 🎉
