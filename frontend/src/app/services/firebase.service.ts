import { Injectable } from '@angular/core';
import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getFirestore, Firestore, doc, onSnapshot, getDoc, setDoc } from 'firebase/firestore';
import {
  getAuth,
  Auth,
  GoogleAuthProvider,
  signInWithPopup,
  onAuthStateChanged,
  signOut,
  User,
} from 'firebase/auth';
import { AnnouncementConfig } from '../models/lavtech.models';

const FIREBASE_CONFIG = {
  apiKey: 'AIzaSyDyrwWFMxIeTwcddpOJeLNrqIRp1jvhckE',
  authDomain: 'lavtech-cdc3a.firebaseapp.com',
  projectId: 'lavtech-cdc3a',
  storageBucket: 'lavtech-cdc3a.firebasestorage.app',
  messagingSenderId: '692474109769',
  appId: '1:692474109769:web:04f0367e1fa298fdb60498',
};

@Injectable({
  providedIn: 'root',
})
export class FirebaseService {
  private app: FirebaseApp | null = null;
  public db: Firestore | null = null;
  public auth: Auth | null = null;

  constructor() {
    try {
      this.app = getApps().length ? getApp() : initializeApp(FIREBASE_CONFIG);
      this.db = getFirestore(this.app);
      this.auth = getAuth(this.app);
    } catch (err) {
      console.error('Firebase initialization notice:', err);
    }
  }

  listenToAnnouncement(callback: (config: AnnouncementConfig) => void): () => void {
    if (!this.db) return () => {};
    try {
      return onSnapshot(
        doc(this.db, 'settings', 'announcement'),
        (snapshot) => {
          if (snapshot.exists()) {
            callback(snapshot.data() as AnnouncementConfig);
          }
        },
        (err) => {
          console.warn('Announcement real-time Firestore notice:', err);
        }
      );
    } catch (e) {
      console.warn('Firestore snapshot setup notice:', e);
      return () => {};
    }
  }

  onAuthChange(cb: (user: User | null) => void): () => void {
    if (!this.auth) {
      cb(null);
      return () => {};
    }
    return onAuthStateChanged(this.auth, cb);
  }

  async signInWithGmail(): Promise<User> {
    if (!this.auth) {
      throw new Error('Firebase Auth is not initialized.');
    }
    const provider = new GoogleAuthProvider();
    provider.addScope('email');
    provider.addScope('profile');
    provider.setCustomParameters({ prompt: 'select_account' });
    const result = await signInWithPopup(this.auth, provider);
    return result.user;
  }

  async getAdminDetails(uid: string): Promise<{ email?: string; phoneNumber?: string; role?: string; lastLoginAt?: string } | null> {
    if (!this.db) return null;
    try {
      const snap = await getDoc(doc(this.db, 'admin_users', uid));
      if (snap.exists()) {
        return snap.data() as { email?: string; phoneNumber?: string; role?: string; lastLoginAt?: string };
      }
    } catch {}
    return null;
  }

  async recordAdminLoginFirestore(uid: string, email: string, authProvider: string): Promise<void> {
    if (!this.db) return;
    try {
      await setDoc(
        doc(this.db, 'admin_users', uid),
        {
          uid,
          email,
          lastLoginAt: new Date().toISOString(),
          authProvider,
          role: 'admin',
        },
        { merge: true }
      );
    } catch (e) {
      console.warn('Firestore admin details write notice:', e);
    }
  }

  async logout(): Promise<void> {
    if (this.auth) {
      try {
        await signOut(this.auth);
      } catch {}
    }
    if (typeof document !== 'undefined') {
      document.cookie = 'lavtech_admin_session=; path=/; max-age=0';
    }
  }
}
