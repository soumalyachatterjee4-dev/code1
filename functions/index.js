const functions = require("firebase-functions");
const { defineSecret } = require('firebase-functions/params');
const admin = require("firebase-admin");
const { getFirestore } = require('firebase-admin/firestore');
const sgMail = require("@sendgrid/mail");

// Initialize Firebase Admin
if (!admin.apps.length) {
  admin.initializeApp();
}

// Use named Firestore database "exigent" to match client
const db = getFirestore(undefined, 'exigent');

// v2 Secrets
const CRYPT_SECRET = defineSecret('CRYPT_SECRET');
const SENDGRID_API_KEY = defineSecret('SENDGRID_API_KEY');
const ADMIN_EMAIL = defineSecret('ADMIN_EMAIL');

// Set SendGrid API key from env if available (mounted via secret)
try {
  if (process.env.SENDGRID_API_KEY) {
    sgMail.setApiKey(process.env.SENDGRID_API_KEY);
  }
} catch (error) {
  console.warn("SendGrid not configured:", error?.message || error);
}

/**
 * Cloud Function: onSupportTicketCreate
 * Triggers when a new support ticket is created
 * - Sends email notification to admin
 * - Creates admin notification document
 */
exports.onSupportTicketCreate = functions.runWith({ secrets: [SENDGRID_API_KEY, ADMIN_EMAIL] }).region('asia-south1').firestore
  .document("supportTickets/{ticketId}")
  .onCreate(async (snap, context) => {
    const ticketData = snap.data();
    const ticketId = context.params.ticketId;

    try {
      console.log(`Processing new support ticket: ${ticketId}`);

      // Send email notification to admin (if configured)
      const adminEmail = process.env.ADMIN_EMAIL;
      
      if (adminEmail && process.env.SENDGRID_API_KEY) {
        const emailData = {
          to: adminEmail,
          from: {
            email: "noreply@exigent.app",
            name: "EXIGENT Support System"
          },
          subject: `New Support Ticket from ${ticketData.name}`,
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
              <div style="background: linear-gradient(135deg, #3B82F6, #1E40AF); padding: 30px; border-radius: 10px 10px 0 0;">
                <h1 style="color: white; margin: 0; font-size: 24px;">New Support Ticket</h1>
                <p style="color: #E5E7EB; margin: 10px 0 0 0;">A new support request has been submitted</p>
              </div>
              
              <div style="background: #F9FAFB; padding: 30px; border-radius: 0 0 10px 10px; border: 1px solid #E5E7EB;">
                <div style="background: white; padding: 20px; border-radius: 8px; margin-bottom: 20px; border-left: 4px solid #3B82F6;">
                  <h2 style="margin: 0 0 15px 0; color: #1F2937; font-size: 18px;">Ticket Details</h2>
                  <p style="margin: 8px 0; color: #374151;"><strong>Ticket ID:</strong> ${ticketId}</p>
                  <p style="margin: 8px 0; color: #374151;"><strong>Customer Name:</strong> ${ticketData.name}</p>
                  <p style="margin: 8px 0; color: #374151;"><strong>Mobile Number:</strong> ${ticketData.mobile}</p>
                  <p style="margin: 8px 0; color: #374151;"><strong>Priority:</strong> ${ticketData.priority || 'Normal'}</p>
                  <p style="margin: 8px 0; color: #374151;"><strong>Created:</strong> ${new Date().toLocaleString()}</p>
                </div>
                
                <div style="background: white; padding: 20px; border-radius: 8px; border-left: 4px solid #10B981;">
                  <h3 style="margin: 0 0 15px 0; color: #1F2937; font-size: 16px;">Customer Message</h3>
                  <div style="background: #F3F4F6; padding: 15px; border-radius: 6px; font-style: italic; color: #374151; line-height: 1.5;">
                    "${ticketData.message}"
                  </div>
                </div>
                
                <div style="margin-top: 30px; text-align: center;">
                  <a href="${'https://your-app.com'}/dashboard/support" 
                     style="background: #3B82F6; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; font-weight: 600; display: inline-block;">
                    View in Dashboard
                  </a>
                </div>
                
                <div style="margin-top: 20px; padding-top: 20px; border-top: 1px solid #E5E7EB; text-align: center; color: #6B7280; font-size: 14px;">
                  <p>This is an automated notification from EXIGENT Support System</p>
                </div>
              </div>
            </div>
          `,
          text: `
New Support Ticket Received

Ticket ID: ${ticketId}
Customer: ${ticketData.name}
Mobile: ${ticketData.mobile}
Priority: ${ticketData.priority || 'Normal'}
Created: ${new Date().toLocaleString()}

Message:
${ticketData.message}

View this ticket in your dashboard: https://your-app.com/dashboard/support
          `
        };

        await sgMail.send(emailData);
        console.log(`Email sent successfully for ticket ${ticketId}`);
      }

      // Create admin notification
      await db.collection("adminNotifications").add({
        type: "support_ticket",
        ticketId: ticketId,
        title: `New Support Ticket from ${ticketData.name}`,
        message: `${ticketData.name} submitted a support request: ${ticketData.message.substring(0, 100)}${ticketData.message.length > 100 ? '...' : ''}`,
        customerName: ticketData.name,
        customerMobile: ticketData.mobile,
        priority: ticketData.priority || "normal",
        read: false,
        createdAt: admin.firestore.FieldValue.serverTimestamp()
      });

      console.log(`Admin notification created for ticket ${ticketId}`);

    } catch (error) {
      console.error(`Error processing support ticket ${ticketId}:`, error);
      
      // Create error notification for admin
      try {
        await db.collection("adminNotifications").add({
          type: "system_error",
          title: "Support Ticket Processing Error",
          message: `Failed to process support ticket ${ticketId}: ${error.message}`,
          read: false,
          createdAt: admin.firestore.FieldValue.serverTimestamp()
        });
      } catch (notificationError) {
        console.error("Failed to create error notification:", notificationError);
      }
    }
  });

/**
 * Callable function: markNotificationsRead
 * Marks support notifications as read
 */
exports.markNotificationsRead = functions.runWith({ secrets: [SENDGRID_API_KEY, ADMIN_EMAIL] }).region('asia-south1').https.onCall(async (data, context) => {
  // Check if user is authenticated and is admin
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'User must be authenticated');
  }

  try {
    const { notificationIds } = data;
    const batch = db.batch();

    if (notificationIds && Array.isArray(notificationIds)) {
      // Mark specific notifications as read
      notificationIds.forEach(id => {
        const notificationRef = db.collection('adminNotifications').doc(id);
        batch.update(notificationRef, { read: true });
      });
    } else {
      // Mark all unread support notifications as read
      const unreadNotifications = await db.collection('adminNotifications')
        .where('type', '==', 'support_ticket')
        .where('read', '==', false)
        .get();

      unreadNotifications.docs.forEach(doc => {
        batch.update(doc.ref, { read: true });
      });
    }

    await batch.commit();
    return { success: true, message: 'Notifications marked as read' };

  } catch (error) {
    console.error('Error marking notifications as read:', error);
    throw new functions.https.HttpsError('internal', 'Failed to mark notifications as read');
  }
});

/**
 * Callable function: getSupportTicketStats
 * Returns support ticket statistics for dashboard
 */
exports.getSupportTicketStats = functions.runWith({ secrets: [SENDGRID_API_KEY, ADMIN_EMAIL] }).region('asia-south1').https.onCall(async (data, context) => {
  // Check if user is authenticated and is admin
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'User must be authenticated');
  }

  try {
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - (30 * 24 * 60 * 60 * 1000));

    // Get total tickets
    const totalTickets = await db.collection('supportTickets').count().get();
    
    // Get open tickets
    const openTickets = await db.collection('supportTickets')
      .where('status', '==', 'open')
      .count()
      .get();

    // Get recent tickets (last 30 days)
    const recentTickets = await db.collection('supportTickets')
      .where('createdAt', '>=', thirtyDaysAgo)
      .count()
      .get();

    return {
      total: totalTickets.data().count,
      open: openTickets.data().count,
      recent: recentTickets.data().count,
      closed: totalTickets.data().count - openTickets.data().count
    };

  } catch (error) {
    console.error('Error getting support ticket stats:', error);
    throw new functions.https.HttpsError('internal', 'Failed to get ticket statistics');
  }
});

// ========= Encrypted Bookings (AES-256-GCM) =========
const { getActiveKeys, encryptJson, decryptJson } = require('./crypto');

let ENCRYPTION_KEYS;
try {
  ENCRYPTION_KEYS = getActiveKeys();
  if (!ENCRYPTION_KEYS?.[0]) throw new Error('No active key');
  console.log('Encryption keys loaded');
} catch (e) {
  console.error('Encryption key configuration error');
  // Fail fast so misconfig is visible early
  throw e;
}

function isValidDoctorId(v) {
  return typeof v === 'string' && /^[a-zA-Z0-9_-]{3,128}$/.test(v);
}

function sanitizeBooking(input) {
  const b = input || {};
  const out = {
    name: String(b.name || '').trim().slice(0, 80),
    age: Number.isFinite(+b.age) ? Math.max(0, Math.min(120, +b.age)) : null,
    mobile: String(b.mobile || '').trim().slice(0, 20),
    gender: String(b.gender || '').trim().slice(0, 20),
    symptoms: String(b.symptoms || '').trim().slice(0, 1000),
  };
  if (!out.name || !out.mobile) {
    throw new functions.https.HttpsError('invalid-argument', 'Missing required fields');
  }
  return out;
}

exports.createEncryptedBooking = functions.runWith({ secrets: [CRYPT_SECRET] }).region('asia-south1')
  .runWith({ memory: '256MB', timeoutSeconds: 15 })
  .https.onCall(async (data, _context) => {
    try {
      const { doctorId, booking } = data || {};
      if (!isValidDoctorId(doctorId)) {
        throw new functions.https.HttpsError('invalid-argument', 'Invalid doctorId');
      }
      const safeBooking = sanitizeBooking(booking);

      const enc = encryptJson(safeBooking, ENCRYPTION_KEYS[0]);
      const ref = db.collection('doctors').doc(doctorId).collection('bookings').doc();
      await ref.set({
        ciphertext: enc.ciphertext,
        iv: enc.iv,
        tag: enc.tag,
        schema: 'v1',
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      });

      return { bookingId: ref.id };
    } catch (err) {
      console.error('createEncryptedBooking error', err?.code || err?.message || err);
      if (err instanceof functions.https.HttpsError) throw err;
      throw new functions.https.HttpsError('internal', 'Failed to create booking');
    }
  });

exports.decryptBooking = functions.runWith({ secrets: [CRYPT_SECRET] }).region('asia-south1')
  .runWith({ memory: '256MB', timeoutSeconds: 15 })
  .https.onCall(async (data, context) => {
    try {
      const { doctorId, bookingId } = data || {};
      if (!context.auth) {
        throw new functions.https.HttpsError('unauthenticated', 'Auth required');
      }
      if (!isValidDoctorId(doctorId) || typeof bookingId !== 'string') {
        throw new functions.https.HttpsError('invalid-argument', 'Invalid arguments');
      }

      const token = context.auth.token || {};
      const uid = context.auth.uid;
      let authorized = (token.role === 'doctor' && token.doctorId === doctorId);
      if (!authorized) {
        const docSnap = await db.collection('doctors').doc(doctorId).get();
        const ownerUid = docSnap.exists ? docSnap.data().ownerUid : null;
        authorized = ownerUid && ownerUid === uid;
      }
      if (!authorized) {
        throw new functions.https.HttpsError('permission-denied', 'Not allowed');
      }

      const ref = db.collection('doctors').doc(doctorId).collection('bookings').doc(bookingId);
      const snap = await ref.get();
      if (!snap.exists) {
        throw new functions.https.HttpsError('not-found', 'Booking not found');
      }
      const enc = snap.data();
      const plaintext = decryptJson({
        ciphertext: enc.ciphertext,
        iv: enc.iv,
        tag: enc.tag,
      }, ENCRYPTION_KEYS);

      return plaintext;
    } catch (err) {
      console.error('decryptBooking error', err?.code || err?.message || err);
      if (err instanceof functions.https.HttpsError) throw err;
      throw new functions.https.HttpsError('internal', 'Failed to decrypt booking');
    }
  });
