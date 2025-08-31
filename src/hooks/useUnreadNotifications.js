import { useState, useEffect } from 'react';
import { 
  collection, 
  query, 
  where, 
  onSnapshot, 
  updateDoc, 
  doc,
  writeBatch 
} from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, db } from '../lib/firebase';

export function useUnreadNotifications() {
  const [user, setUser] = useState(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifications, setNotifications] = useState([]);

  // Track authentication state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
    });
    
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) {
      setUnreadCount(0);
      setNotifications([]);
      return;
    }

    // Listen to unread notifications
    const q = query(
      collection(db, 'adminNotifications'),
      where('read', '==', false),
      where('type', '==', 'support_ticket')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const notificationsList = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
      setNotifications(notificationsList);
      setUnreadCount(notificationsList.length);
    });

    return () => unsubscribe();
  }, [user]);

  const markAsRead = async (notificationIds = null) => {
    if (!user) return;

    try {
      const batch = writeBatch(db);
      
      // If no specific IDs provided, mark all as read
      const idsToMark = notificationIds || notifications.map(n => n.id);
      
      idsToMark.forEach(id => {
        const notificationRef = doc(db, 'adminNotifications', id);
        batch.update(notificationRef, { read: true });
      });

      await batch.commit();
    } catch (error) {
      console.error('Error marking notifications as read:', error);
    }
  };

  return {
    unreadCount,
    notifications,
    markAsRead
  };
}
