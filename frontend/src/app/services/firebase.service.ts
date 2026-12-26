import { Injectable } from '@angular/core';
import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getFirestore, Firestore, doc, onSnapshot, getDoc, setDoc } from 'firebase/firestore';
import {
  getAuth,
  Auth,
  sendSignInLinkToEmail,
  isSignInWithEmailLink,
  signInWithEmailLink,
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

const EMAIL_LINK_STORAGE_KEY = 'lavtech_admin_email_link';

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

  async sendEmailApprovalLink(email: string, requestId?: string): Promise<void> {
    if (!this.auth) {
      throw new Error('Firebase Auth is not initialized.');
    }
    const baseOrigin = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:8081';
    const redirectUrl = requestId
      ? `${baseOrigin}/ram?reqId=${encodeURIComponent(requestId)}`
      : `${baseOrigin}/ram`;

    await sendSignInLinkToEmail(this.auth, email, {
      url: redirectUrl,
      handleCodeInApp: true,
    });

    if (typeof window !== 'undefined') {
      window.localStorage.setItem(EMAIL_LINK_STORAGE_KEY, email);
    }
  }

  isEmailApprovalCallback(): boolean {
    if (!this.auth || typeof window === 'undefined') return false;
    return isSignInWithEmailLink(this.auth, window.location.href);
  }

  getStoredApprovalEmail(): string {
    if (typeof window === 'undefined') return '';
    return window.localStorage.getItem(EMAIL_LINK_STORAGE_KEY) || '';
  }

  async completeEmailApprovalSignIn(email: string): Promise<User> {
    if (!this.auth || typeof window === 'undefined') {
      throw new Error('Firebase Auth is not initialized.');
    }
    const cred = await signInWithEmailLink(this.auth, email, window.location.href);
    window.localStorage.removeItem(EMAIL_LINK_STORAGE_KEY);
    return cred.user;
  }

  async getLoginRequestFromFirestore(
    requestId: string
  ): Promise<{ status?: string; email?: string; uid?: string; sessionToken?: string } | null> {
    if (!this.db || !requestId) return null;
    try {
      const snap = await getDoc(doc(this.db, 'admin_login_requests', requestId));
      if (snap.exists()) {
        return snap.data() as { status?: string; email?: string; uid?: string; sessionToken?: string };
      }
    } catch {}
    return null;
  }

  listenToLoginRequest(
    requestId: string,
    callback: (data: { status?: string; email?: string; uid?: string; sessionToken?: string }) => void
  ): () => void {
    if (!this.db || !requestId) return () => {};
    try {
      return onSnapshot(
        doc(this.db, 'admin_login_requests', requestId),
        (snapshot) => {
          if (snapshot.exists()) {
            callback(snapshot.data() as { status?: string; email?: string; uid?: string; sessionToken?: string });
          }
        },
        (err) => {
          console.warn('Login request Firestore listener notice:', err);
        }
      );
    } catch {
      return () => {};
    }
  }

  async markLoginRequestApprovedFirestore(
    requestId: string,
    uid: string,
    email: string,
    sessionToken: string
  ): Promise<void> {
    if (!this.db || !requestId) return;
    try {
      await setDoc(
        doc(this.db, 'admin_login_requests', requestId),
        {
          requestId,
          status: 'approved',
          uid,
          email,
          sessionToken,
          approvedAt: new Date().toISOString(),
        },
        { merge: true }
      );
    } catch (e) {
      console.warn('Firestore login request approval write notice:', e);
    }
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
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(EMAIL_LINK_STORAGE_KEY);
    }
    if (typeof document !== 'undefined') {
      document.cookie = 'lavtech_admin_session=; path=/; max-age=0';
    }
  }
}
