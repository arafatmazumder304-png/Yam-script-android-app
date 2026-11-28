import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  setPersistence,
  indexedDBLocalPersistence,
  browserLocalPersistence,
  User as FirebaseUser
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  getDocFromServer,
  serverTimestamp
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import { User, UserRole } from './types';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

// Keep authenticated Google session persisted across app exits & restarts
void setPersistence(auth, indexedDBLocalPersistence).catch(() =>
  setPersistence(auth, browserLocalPersistence).catch(() => {})
);

export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: 'select_account'
});

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map(provider => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
testConnection();

const ADMIN_EMAILS = new Set([
  'sadiya84999@gmail.com',
  'arafatmazumder304@gmail.com',
]);

function deriveDefaultRole(email: string | null): UserRole {
  if (email && ADMIN_EMAILS.has(email.trim().toLowerCase())) {
    return 'admin';
  }
  return 'customer';
}

const inFlightProfileSyncs = new Map<string, Promise<User>>();

export async function syncGoogleUserProfile(firebaseUser: FirebaseUser): Promise<User> {
  const existingSync = inFlightProfileSyncs.get(firebaseUser.uid);
  if (existingSync) {
    return existingSync;
  }

  const syncPromise = performSyncGoogleUserProfile(firebaseUser).finally(() => {
    inFlightProfileSyncs.delete(firebaseUser.uid);
  });
  inFlightProfileSyncs.set(firebaseUser.uid, syncPromise);
  return syncPromise;
}

async function performSyncGoogleUserProfile(firebaseUser: FirebaseUser): Promise<User> {
  const uid = firebaseUser.uid;
  const email = (firebaseUser.email || '').trim().slice(0, 254);
  const rawName = (firebaseUser.displayName || email.split('@')[0] || 'YAM Shopper').trim();
  const displayName = (rawName || 'YAM Shopper').slice(0, 120);
  const photoUrl = (firebaseUser.photoURL || '/default_user_pfp.jpeg').slice(0, 1000);
  const cleanPhone = firebaseUser.phoneNumber ? firebaseUser.phoneNumber.trim().slice(0, 30) : '';
  const defaultRole = deriveDefaultRole(firebaseUser.email);
  const userDocPath = `users/${uid}`;
  const userRef = doc(db, 'users', uid);

  // Build baseline client user immediately from Google Auth
  let resolvedUser: User = {
    id: uid,
    name: displayName,
    email,
    phone: cleanPhone || undefined,
    role: defaultRole,
    avatarUrl: photoUrl,
    createdAt: new Date().toISOString().split('T')[0],
  };

  if (!firebaseUser.emailVerified) {
    return resolvedUser;
  }

  try {
    const snap = await getDoc(userRef);
    if (snap.exists()) {
      const data = snap.data();
      const storedRole: UserRole =
        data.role === 'admin' || defaultRole === 'admin' ? 'admin' : 'customer';

      resolvedUser = {
        id: uid,
        name: typeof data.name === 'string' && data.name.trim() ? data.name.trim().slice(0, 120) : displayName,
        email: typeof data.email === 'string' && data.email.trim() ? data.email.trim().slice(0, 254) : email,
        phone: typeof data.phone === 'string' && data.phone.trim() ? data.phone.trim().slice(0, 30) : resolvedUser.phone,
        role: storedRole,
        avatarUrl: photoUrl || (typeof data.avatarUrl === 'string' ? data.avatarUrl : '/default_user_pfp.jpeg'),
        createdAt: new Date().toISOString().split('T')[0],
      };

      try {
        await updateDoc(userRef, {
          name: resolvedUser.name.slice(0, 120),
          avatarUrl: photoUrl,
          updatedAt: serverTimestamp(),
        });
      } catch (updateErr) {
        handleFirestoreError(updateErr, OperationType.UPDATE, userDocPath);
      }
    } else {
      const payload: Record<string, unknown> = {
        uid,
        name: displayName,
        email,
        avatarUrl: photoUrl,
        role: defaultRole,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (cleanPhone) {
        payload.phone = cleanPhone;
      }

      try {
        await setDoc(userRef, payload);
      } catch (createErr) {
        handleFirestoreError(createErr, OperationType.CREATE, userDocPath);
      }
    }
  } catch (err) {
    // Re-throw structured Firestore errors, or log if offline/unavailable while returning verified Google Auth session
    if (err instanceof Error && err.message.startsWith('{')) {
      console.error('Firestore profile sync warning:', err.message);
    } else {
      handleFirestoreError(err, OperationType.GET, userDocPath);
    }
  }

  return resolvedUser;
}

export async function updateFirestoreUserProfile(
  uid: string,
  updates: { name?: string; phone?: string }
): Promise<void> {
  if (!auth.currentUser || auth.currentUser.uid !== uid || !auth.currentUser.emailVerified) {
    return;
  }

  const userDocPath = `users/${uid}`;
  const userRef = doc(db, 'users', uid);
  const payload: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };
  if (typeof updates.name === 'string' && updates.name.trim()) {
    payload.name = updates.name.trim().slice(0, 120);
  }
  if (typeof updates.phone === 'string') {
    payload.phone = updates.phone.trim().slice(0, 30);
  }

  try {
    await updateDoc(userRef, payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, userDocPath);
  }
}

export interface AndroidGoogleAccountResult {
  status: 'selected' | 'cancelled' | 'unavailable';
  email: string;
}

export function pickAndroidGoogleAccount(): Promise<AndroidGoogleAccountResult> {
  if (typeof window === 'undefined') {
    return Promise.resolve({ status: 'unavailable', email: '' });
  }
  const bridge = (window as unknown as {
    YamAndroidAuth?: { pickGoogleAccount?: (cbName: string) => void };
  }).YamAndroidAuth;

  if (!bridge || typeof bridge.pickGoogleAccount !== 'function') {
    return Promise.resolve({ status: 'unavailable', email: '' });
  }

  return new Promise((resolve) => {
    const callbackName = `__yamGooglePick_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
    let settled = false;

    const cleanup = () => {
      try {
        delete (window as unknown as Record<string, unknown>)[callbackName];
      } catch {
        (window as unknown as Record<string, unknown>)[callbackName] = undefined;
      }
    };

    const timer = window.setTimeout(() => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve({ status: 'unavailable', email: '' });
    }, 60000);

    (window as unknown as Record<string, unknown>)[callbackName] = (payload: unknown) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      cleanup();
      const obj = (payload && typeof payload === 'object' ? payload : {}) as {
        status?: string;
        email?: string;
      };
      const status =
        obj.status === 'selected' || obj.status === 'cancelled' ? obj.status : 'unavailable';
      const email = typeof obj.email === 'string' ? obj.email.trim() : '';
      resolve({ status, email });
    };

    try {
      bridge.pickGoogleAccount!(callbackName);
    } catch {
      if (!settled) {
        settled = true;
        window.clearTimeout(timer);
        cleanup();
        resolve({ status: 'unavailable', email: '' });
      }
    }
  });
}

export { GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged };
