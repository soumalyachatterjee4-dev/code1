# Firestore Sample Doctor Document

To test your microsite, create a document in Firestore:

## Collection: `doctors`
## Document ID: `{yourAuthUid}` (or any doctorId)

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
    "address": "123 Medical Street, Andheri West, Mumbai - 400058",
    "mapLink": "https://maps.google.com/?q=Kumar+Orthopedic+Clinic+Mumbai",
    "timings": [
      {
        "label": "Mon - Fri",
        "slot": "9:00 AM - 1:00 PM"
      },
      {
        "label": "Sat",
        "slot": "9:00 AM - 12:00 PM"
      },
      {
        "label": "Sun",
        "slot": "Closed"
      }
    ],
    "services": [
      "Joint Replacement Surgery",
      "Sports Injury Treatment",
      "Fracture Treatment",
      "Arthroscopy",
      "General Orthopedic Consultation"
    ]
  },
  "contact": {
    "phone": "+919876543210",
    "whatsapp": "9876543210"
  },
  "microsite": {
    "enabled": true,
    "bookingUrl": "/book/your-doctor-id"
  },
  "ownerUid": "your-auth-uid-here"
}
```

## Testing Steps:

1. **Create the document in Firestore console**
2. **Set `microsite.enabled: true`**
3. **Set `ownerUid` to your Firebase Auth UID**
4. **Visit**: `http://localhost:5173/mini/{doctorId}`
5. **Dashboard QR should generate**: Point to the same URL

## Production URLs:
- After Firebase deploy: `https://your-project.web.app/mini/{doctorId}`
- Custom domain: `https://your-domain.com/mini/{doctorId}`

## Next Steps:
```bash
# Deploy to Firebase Hosting
firebase deploy --only hosting

# Deploy Firestore rules
firebase deploy --only firestore:rules
```

The microsite will:
- ✅ Show doctor profile with photo, name, specialization
- ✅ Display clinic information and timings  
- ✅ List services offered
- ✅ Provide contact options (call, WhatsApp)
- ✅ Generate QR code for sharing
- ✅ Work as a standalone public page
- ✅ Be accessible only if `microsite.enabled = true`
