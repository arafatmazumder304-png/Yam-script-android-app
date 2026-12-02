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
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
  sendPasswordResetEmail,
  sendEmailVerification,
  updatePassword,
  EmailAuthProvider,
  reauthenticateWithCredential,
  User as FirebaseUser
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  collection,
  getDoc,
  setDoc,
  updateDoc,
  onSnapshot,
  getDocFromServer,
  serverTimestamp,
  Unsubscribe
} from 'firebase/firestore';
import {
  getStorage,
  ref as storageRef,
  uploadBytesResumable,
  getDownloadURL
} from 'firebase/storage';
import firebaseConfig from '../firebase-applet-config.json';
import { Product, SliderItem, User, UserRole, WebsiteSettings } from './types';
import { optimizeImageForUpload, MAX_IMAGE_URL_LENGTH } from './utils/imageHost';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const storage = getStorage(app);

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
  const photoUrl = (firebaseUser.photoURL || '/default_user_pfp.jpeg').slice(0, MAX_IMAGE_URL_LENGTH);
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

      const existingAvatar =
        typeof data.avatarUrl === 'string' &&
        data.avatarUrl.trim() &&
        data.avatarUrl.trim() !== '/default_user_pfp.jpeg'
          ? data.avatarUrl.trim().slice(0, MAX_IMAGE_URL_LENGTH)
          : '';

      const effectiveAvatar = existingAvatar || photoUrl;

      resolvedUser = {
        id: uid,
        name: typeof data.name === 'string' && data.name.trim() ? data.name.trim().slice(0, 120) : displayName,
        email: typeof data.email === 'string' && data.email.trim() ? data.email.trim().slice(0, 254) : email,
        phone: typeof data.phone === 'string' && data.phone.trim() ? data.phone.trim().slice(0, 30) : resolvedUser.phone,
        role: storedRole,
        avatarUrl: effectiveAvatar,
        createdAt: new Date().toISOString().split('T')[0],
      };

      try {
        await updateDoc(userRef, {
          name: resolvedUser.name.slice(0, 120),
          avatarUrl: effectiveAvatar,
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
  updates: { name?: string; phone?: string; avatarUrl?: string }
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
  if (typeof updates.avatarUrl === 'string' && updates.avatarUrl.trim() && !updates.avatarUrl.startsWith('data:')) {
    payload.avatarUrl = updates.avatarUrl.trim().slice(0, MAX_IMAGE_URL_LENGTH);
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

interface LocalAuthAccount {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: UserRole;
  avatarUrl: string;
  passwordSalt: string;
  passwordHash: string;
  createdAt: string;
}

const LOCAL_ACCOUNTS_KEY = 'yam_fashion_v2_accounts';
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function loadLocalAccounts(): LocalAuthAccount[] {
  try {
    const raw = localStorage.getItem(LOCAL_ACCOUNTS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveLocalAccounts(accounts: LocalAuthAccount[]): void {
  try {
    localStorage.setItem(LOCAL_ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch {
    // ignore storage quota errors
  }
}

function generateSaltHex(): string {
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  }
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

async function hashPasswordWithSalt(password: string, salt: string): Promise<string> {
  const input = `${salt}:${password}`;
  if (typeof crypto !== 'undefined' && crypto.subtle && typeof TextEncoder !== 'undefined') {
    const encoded = new TextEncoder().encode(input);
    const digest = await crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
  }
  // Deterministic fallback hash only if WebCrypto subtle is unavailable
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < input.length; i++) {
    const c = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 0x01000193);
    h2 = Math.imul(h2 ^ (c + i), 0x85ebca6b);
  }
  return `${(h1 >>> 0).toString(16)}-${(h2 >>> 0).toString(16)}`;
}

function isFirebaseEmailAuthDisabled(error: unknown): boolean {
  const code = (error as { code?: string })?.code || '';
  const msg = ((error as { message?: string })?.message || '').toUpperCase();
  return (
    code === 'auth/operation-not-allowed' ||
    code === 'auth/admin-restricted-operation' ||
    msg.includes('PASSWORD_LOGIN_DISABLED') ||
    msg.includes('OPERATION_NOT_ALLOWED')
  );
}

function mapFirebaseEmailAuthError(error: unknown): string {
  const code = (error as { code?: string })?.code || '';
  switch (code) {
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Please sign in instead.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/weak-password':
      return 'Password must be at least 6 characters long.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Invalid email or password. Please check your credentials and try again.';
    case 'auth/too-many-requests':
      return 'Too many failed attempts. Please wait a moment and try again.';
    case 'auth/user-disabled':
      return 'This account has been disabled. Please contact support.';
    default:
      return (error as { message?: string })?.message || 'Authentication failed. Please try again.';
  }
}

export function updateLocalAccountProfile(
  uid: string,
  email: string,
  updates: { name?: string; phone?: string; avatarUrl?: string }
): void {
  const accounts = loadLocalAccounts();
  const normalizedEmail = email.trim().toLowerCase();
  let changed = false;
  const next = accounts.map((acc) => {
    if (acc.id === uid || (normalizedEmail && acc.email.toLowerCase() === normalizedEmail)) {
      changed = true;
      return {
        ...acc,
        ...(typeof updates.name === 'string' && updates.name.trim()
          ? { name: updates.name.trim().slice(0, 120) }
          : {}),
        ...(typeof updates.phone === 'string' ? { phone: updates.phone.trim().slice(0, 30) } : {}),
        ...(typeof updates.avatarUrl === 'string' && updates.avatarUrl.trim() && !updates.avatarUrl.startsWith('data:')
          ? { avatarUrl: updates.avatarUrl.trim().slice(0, MAX_IMAGE_URL_LENGTH) }
          : {}),
      };
    }
    return acc;
  });
  if (changed) {
    saveLocalAccounts(next);
  }
}

export async function registerWithEmailPassword(params: {
  name: string;
  email: string;
  phone: string;
  password: string;
}): Promise<User> {
  const cleanName = params.name.trim().slice(0, 120);
  const cleanEmail = params.email.trim().toLowerCase().slice(0, 254);
  const cleanPhone = params.phone.trim().slice(0, 30);
  const password = params.password;

  if (cleanName.length < 2) {
    throw new Error('Please enter your full name (at least 2 characters).');
  }
  if (!EMAIL_REGEX.test(cleanEmail)) {
    throw new Error('Please enter a valid email address.');
  }
  if (cleanPhone && cleanPhone.length < 6) {
    throw new Error('Please enter a valid phone number.');
  }
  if (password.length < 6) {
    throw new Error('Password must be at least 6 characters long.');
  }

  try {
    const cred = await createUserWithEmailAndPassword(auth, cleanEmail, password);
    await updateProfile(cred.user, { displayName: cleanName }).catch(() => {});
    void sendEmailVerification(cred.user).catch(() => {});

    const accounts = loadLocalAccounts().filter((a) => a.email.toLowerCase() !== cleanEmail);
    const salt = generateSaltHex();
    const hash = await hashPasswordWithSalt(password, salt);
    const createdAt = new Date().toISOString().split('T')[0];

    accounts.push({
      id: cred.user.uid,
      name: cleanName,
      email: cleanEmail,
      phone: cleanPhone || undefined,
      role: 'customer',
      avatarUrl: '/default_user_pfp.jpeg',
      passwordSalt: salt,
      passwordHash: hash,
      createdAt,
    });
    saveLocalAccounts(accounts);

    return {
      id: cred.user.uid,
      name: cleanName,
      email: cleanEmail,
      phone: cleanPhone || undefined,
      role: 'customer',
      avatarUrl: '/default_user_pfp.jpeg',
      walletBalance: 0,
      createdAt,
    };
  } catch (err) {
    if (!isFirebaseEmailAuthDisabled(err)) {
      throw new Error(mapFirebaseEmailAuthError(err));
    }

    // Fallback: secure local salted SHA-256 registration when Firebase Email/Password provider isn't toggled on yet
    const accounts = loadLocalAccounts();
    if (accounts.some((a) => a.email.toLowerCase() === cleanEmail)) {
      throw new Error('An account with this email already exists. Please sign in instead.');
    }

    const salt = generateSaltHex();
    const passwordHash = await hashPasswordWithSalt(password, salt);
    const createdAt = new Date().toISOString().split('T')[0];
    const newAccount: LocalAuthAccount = {
      id: `usr-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`,
      name: cleanName,
      email: cleanEmail,
      phone: cleanPhone || undefined,
      role: 'customer',
      avatarUrl: '/default_user_pfp.jpeg',
      passwordSalt: salt,
      passwordHash,
      createdAt,
    };
    saveLocalAccounts([...accounts, newAccount]);

    return {
      id: newAccount.id,
      name: newAccount.name,
      email: newAccount.email,
      phone: newAccount.phone,
      role: 'customer',
      avatarUrl: newAccount.avatarUrl,
      walletBalance: 0,
      createdAt: newAccount.createdAt,
    };
  }
}

export async function loginWithEmailPassword(params: {
  email: string;
  password: string;
}): Promise<User> {
  const cleanEmail = params.email.trim().toLowerCase().slice(0, 254);
  const password = params.password;

  if (!EMAIL_REGEX.test(cleanEmail)) {
    throw new Error('Please enter a valid email address.');
  }
  if (!password) {
    throw new Error('Please enter your password.');
  }

  try {
    const cred = await signInWithEmailAndPassword(auth, cleanEmail, password);
    const localMatch = loadLocalAccounts().find(
      (a) => a.id === cred.user.uid || a.email.toLowerCase() === cleanEmail
    );
    const synced = await syncGoogleUserProfile(cred.user);
    return {
      ...synced,
      name: synced.name || localMatch?.name || cleanEmail.split('@')[0],
      phone: synced.phone || localMatch?.phone,
    };
  } catch (err) {
    if (!isFirebaseEmailAuthDisabled(err)) {
      throw new Error(mapFirebaseEmailAuthError(err));
    }

    const accounts = loadLocalAccounts();
    const found = accounts.find((a) => a.email.toLowerCase() === cleanEmail);
    if (!found) {
      throw new Error('No account found with this email. Please create an account first.');
    }

    const computedHash = await hashPasswordWithSalt(password, found.passwordSalt);
    if (computedHash !== found.passwordHash) {
      throw new Error('Incorrect password. Please check your password and try again.');
    }

    return {
      id: found.id,
      name: found.name,
      email: found.email,
      phone: found.phone,
      role: found.role,
      avatarUrl: found.avatarUrl || '/default_user_pfp.jpeg',
      createdAt: found.createdAt,
    };
  }
}

export async function resetAccountPassword(email: string): Promise<string> {
  const cleanEmail = email.trim().toLowerCase().slice(0, 254);
  if (!EMAIL_REGEX.test(cleanEmail)) {
    throw new Error('Please enter a valid email address.');
  }

  try {
    await sendPasswordResetEmail(auth, cleanEmail);
    return `Password reset link sent to ${cleanEmail}. Check your inbox or spam folder.`;
  } catch (err) {
    if (!isFirebaseEmailAuthDisabled(err)) {
      const code = (err as { code?: string })?.code || '';
      if (code === 'auth/user-not-found') {
        throw new Error('No account found with this email address.');
      }
      throw new Error(mapFirebaseEmailAuthError(err));
    }
    const existsLocally = loadLocalAccounts().some((a) => a.email.toLowerCase() === cleanEmail);
    if (!existsLocally) {
      throw new Error('No registered account found with this email address.');
    }
    return 'Sign in with your existing password to update it in Account > Security, or use Google Sign-In.';
  }
}

export async function changeUserPassword(
  email: string,
  currentPassword: string,
  newPassword: string
): Promise<void> {
  if (!currentPassword) {
    throw new Error('Please enter your current password.');
  }
  if (newPassword.length < 6) {
    throw new Error('New password must be at least 6 characters long.');
  }

  const cleanEmail = email.trim().toLowerCase();

  if (auth.currentUser && auth.currentUser.email) {
    const hasPasswordProvider = auth.currentUser.providerData.some(
      (p) => p.providerId === 'password'
    );
    if (hasPasswordProvider) {
      try {
        const credential = EmailAuthProvider.credential(auth.currentUser.email, currentPassword);
        await reauthenticateWithCredential(auth.currentUser, credential);
        await updatePassword(auth.currentUser, newPassword);
      } catch (err) {
        throw new Error(mapFirebaseEmailAuthError(err));
      }
    }
  }

  const accounts = loadLocalAccounts();
  const idx = accounts.findIndex((a) => a.email.toLowerCase() === cleanEmail);
  if (idx !== -1) {
    const existing = accounts[idx];
    const currentHash = await hashPasswordWithSalt(currentPassword, existing.passwordSalt);
    if (currentHash !== existing.passwordHash) {
      throw new Error('Current password is incorrect.');
    }
    const newSalt = generateSaltHex();
    const newHash = await hashPasswordWithSalt(newPassword, newSalt);
    accounts[idx] = {
      ...existing,
      passwordSalt: newSalt,
      passwordHash: newHash,
    };
    saveLocalAccounts(accounts);
    return;
  }

  if (!auth.currentUser) {
    throw new Error('Unable to update password for this account.');
  }
}

export type MediaUploadFolder = 'products' | 'sliders' | 'branding' | 'avatars';

export async function uploadImageToFirebaseStorage(
  file: File,
  folder: MediaUploadFolder,
  onProgress?: (percent: number) => void
): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose a valid image file (PNG, JPG, WebP, GIF, or SVG).');
  }
  if (file.size > 15 * 1024 * 1024) {
    throw new Error('Image file is too large (max 15 MB).');
  }

  onProgress?.(10);
  const { blob, contentType, extension } = await optimizeImageForUpload(file);
  const cleanName = file.name
    .replace(/\.[^/.]+$/, '')
    .replace(/[^a-zA-Z0-9_-]/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 40) || 'image';

  const objectPath = `store-media/${folder}/${Date.now()}-${cleanName}.${extension}`;
  const fileRef = storageRef(storage, objectPath);
  const uploadTask = uploadBytesResumable(fileRef, blob, {
    contentType,
    cacheControl: 'public,max-age=31536000',
  });

  return new Promise<string>((resolve, reject) => {
    let settled = false;
    const timeout = window.setTimeout(() => {
      if (settled) return;
      settled = true;
      uploadTask.cancel();
      reject(
        new Error(
          'Online upload timed out. Please paste an online hosted image URL (https://...) or check Firebase Storage permissions.'
        )
      );
    }, 35000);

    uploadTask.on(
      'state_changed',
      (snapshot) => {
        if (snapshot.totalBytes > 0) {
          const pct = Math.min(98, Math.max(15, Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100)));
          onProgress?.(pct);
        }
      },
      (error) => {
        if (settled) return;
        settled = true;
        window.clearTimeout(timeout);
        const code = (error as { code?: string })?.code || '';
        if (code === 'storage/unauthorized' || code === 'storage/unauthenticated') {
          reject(
            new Error(
              'Cloud Storage upload requires an authenticated admin/user session with Storage enabled. You can paste any https:// hosted image URL (ImgBB, Postimages, Cloudinary, Google Drive) below.'
            )
          );
          return;
        }
        if (code === 'storage/bucket-not-found' || code === 'storage/project-not-found') {
          reject(
            new Error(
              'Firebase Storage bucket is not initialized yet. Paste an https:// hosted image URL below to update the site immediately.'
            )
          );
          return;
        }
        reject(
          new Error(
            error?.message ||
              'Could not upload file to online storage. Paste any https:// hosted image URL below.'
          )
        );
      },
      async () => {
        if (settled) return;
        settled = true;
        window.clearTimeout(timeout);
        try {
          const downloadUrl = await getDownloadURL(uploadTask.snapshot.ref);
          onProgress?.(100);
          resolve(downloadUrl);
        } catch {
          reject(new Error('Upload finished but failed to generate public HTTPS URL.'));
        }
      }
    );
  });
}

export function isVerifiedAdminSession(): boolean {
  const user = auth.currentUser;
  if (!user || !user.emailVerified || !user.email) return false;
  return ADMIN_EMAILS.has(user.email.trim().toLowerCase());
}

function sanitizeUrlForFirestore(raw: string | undefined, fallback: string): string {
  const val = (raw || '').trim();
  if (!val || val.startsWith('data:') || val.length > MAX_IMAGE_URL_LENGTH) {
    return fallback;
  }
  return val;
}

export async function saveStoreConfigToFirestore(settings: WebsiteSettings): Promise<void> {
  if (!isVerifiedAdminSession()) return;
  const path = 'store_config/public';
  const payload: Record<string, unknown> = {
    websiteName: (settings.websiteName || 'YAM Fashion').slice(0, 120),
    websiteDescription: (settings.websiteDescription || '').slice(0, 1000),
    logoText: (settings.logoText || 'YAM').slice(0, 60),
    logoSubtext: (settings.logoSubtext || 'FASHION STORE').slice(0, 100),
    logoUrl: sanitizeUrlForFirestore(
      settings.logoUrl,
      '/assets/aistudio/Tech_Web_World_Esports_Emblem_755857cc.png'
    ),
    showLogoImage: settings.showLogoImage !== false,
    faviconUrl: sanitizeUrlForFirestore(settings.faviconUrl, '/favicon.ico'),
    primaryColor: (settings.primaryColor || '#4f46e5').slice(0, 30),
    secondaryColor: (settings.secondaryColor || '#0f172a').slice(0, 30),
    accentColor: (settings.accentColor || '#06b6d4').slice(0, 30),
    backgroundColor: (settings.backgroundColor || '#080d1a').slice(0, 30),
    surfaceColor: (settings.surfaceColor || '#0f172a').slice(0, 30),
    textColor: (settings.textColor || '#f1f5f9').slice(0, 30),
    fontFamily: (settings.fontFamily || 'Plus Jakarta Sans').slice(0, 60),
    cardRadius:
      settings.cardRadius === 'sharp' || settings.cardRadius === 'soft'
        ? settings.cardRadius
        : 'rounded',
    gridColumns:
      settings.gridColumns === 2 || settings.gridColumns === 3 ? settings.gridColumns : 4,
    activeThemePreset: (settings.activeThemePreset || 'obsidian-indigo').slice(0, 60),
    currencySymbol: (settings.currencySymbol || '৳').slice(0, 10),
    currencyCode: (settings.currencyCode || 'BDT').slice(0, 10),
    exchangeRate: Math.min(10000, Math.max(1, Number(settings.exchangeRate) || 120)),
    maintenanceMode: Boolean(settings.maintenanceMode),
    whatsappNumber: (settings.whatsappNumber || '').slice(0, 30),
    contactEmail: (settings.contactEmail || '').slice(0, 254),
    facebookUrl: (settings.facebookUrl || '').slice(0, 500),
    telegramUrl: (settings.telegramUrl || '').slice(0, 500),
    youtubeUrl: (settings.youtubeUrl || '').slice(0, 500),
    copyrightText: (settings.copyrightText || '').slice(0, 300),
    noticeBoardEnabled: settings.noticeBoardEnabled !== false,
    heroEnabled: settings.heroEnabled !== false,
    quickChannelsEnabled: settings.quickChannelsEnabled !== false,
    featuredSectionEnabled: settings.featuredSectionEnabled !== false,
    featuredSectionSubtitle: (settings.featuredSectionSubtitle || '').slice(0, 300),
    footerEnabled: settings.footerEnabled !== false,
    sliderAutoplaySpeed: Math.min(
      30000,
      Math.max(1000, Number(settings.sliderAutoplaySpeed) || 5000)
    ),
    sliderTransition: settings.sliderTransition === 'fade' ? 'fade' : 'slide',
    featuredSectionTitle: (settings.featuredSectionTitle || '').slice(0, 200),
    footerDescription: (settings.footerDescription || '').slice(0, 1000),
    footerNoticeHeadline: (settings.footerNoticeHeadline || '').slice(0, 400),
    footerNoticeBody: (settings.footerNoticeBody || '').slice(0, 1000),
    footerSupportHours: (settings.footerSupportHours || '').slice(0, 120),
    heroQuickTagline: (settings.heroQuickTagline || '').slice(0, 200),
    heroMockupTitle: (settings.heroMockupTitle || '').slice(0, 120),
    heroMockupSubtext: (settings.heroMockupSubtext || '').slice(0, 300),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'store_config', 'public'), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function saveStoreProductToFirestore(
  product: Product & { deleted?: boolean }
): Promise<void> {
  if (!isVerifiedAdminSession()) return;
  const cleanId = product.id.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 128);
  const path = `store_products/${cleanId}`;
  const safeThumb = sanitizeUrlForFirestore(
    product.thumbnailUrl,
    '/assets/aistudio/Tech_Web_World_Esports_Emblem_755857cc.png'
  );
  const safeGallery = (product.galleryImages || [])
    .map((u) => sanitizeUrlForFirestore(u, ''))
    .filter(Boolean)
    .slice(0, 12);

  const payload: Record<string, unknown> = {
    id: cleanId,
    name: (product.name || 'Fashion Item').slice(0, 200),
    slug: (product.slug || cleanId).slice(0, 200),
    category: (product.category || "Men's Streetwear").slice(0, 100),
    shortDescription: (product.shortDescription || '').slice(0, 500),
    detailedDescription: (product.detailedDescription || '').slice(0, 4000),
    regularPrice: Math.min(10000000, Math.max(0, Number(product.regularPrice) || 0)),
    discountedPrice: Math.min(10000000, Math.max(0, Number(product.discountedPrice) || 0)),
    featured: Boolean(product.featured),
    published: Boolean(product.published),
    bestSeller: Boolean(product.bestSeller),
    deleted: Boolean(product.deleted),
    version: (product.version || 'Standard').slice(0, 100),
    sizes: (product.sizes || []).slice(0, 20),
    variations: (product.variations || []).slice(0, 20),
    compatibility: (product.compatibility || '').slice(0, 300),
    requirements: (product.requirements || []).slice(0, 20),
    features: (product.features || []).slice(0, 20),
    installationInstructions: (product.installationInstructions || '').slice(0, 2000),
    demoUrl: sanitizeUrlForFirestore(product.demoUrl, ''),
    thumbnailUrl: safeThumb,
    galleryImages: safeGallery.length > 0 ? safeGallery : [safeThumb],
    rating: Math.min(5, Math.max(0, Number(product.rating) || 5)),
    reviewsCount: Math.max(0, Number(product.reviewsCount) || 0),
    salesCount: Math.max(0, Number(product.salesCount) || 0),
    files: (product.files || []).slice(0, 10),
    downloadLimit: Math.min(1000, Math.max(0, Number(product.downloadLimit) || 10)),
    accessDurationDays: Math.min(36500, Math.max(0, Number(product.accessDurationDays) || 365)),
    licenseType: (product.licenseType || '100% Authentic').slice(0, 60),
    lastUpdated: (product.lastUpdated || new Date().toISOString().split('T')[0]).slice(0, 40),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'store_products', cleanId), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function saveStoreSliderToFirestore(
  slider: SliderItem & { deleted?: boolean }
): Promise<void> {
  if (!isVerifiedAdminSession()) return;
  const cleanId = slider.id.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 128);
  const path = `store_sliders/${cleanId}`;
  const payload: Record<string, unknown> = {
    id: cleanId,
    title: (slider.title || 'Featured Banner').slice(0, 200),
    subtitle: (slider.subtitle || '').slice(0, 500),
    badge: (slider.badge || 'NEW SEASON').slice(0, 80),
    imageUrl: sanitizeUrlForFirestore(
      slider.imageUrl,
      '/assets/aistudio/Tech_Web_World_Esports_Emblem_755857cc.png'
    ),
    destinationUrl: (slider.destinationUrl || '#products').slice(0, 500),
    buttonText: (slider.buttonText || 'View Collection').slice(0, 80),
    isActive: Boolean(slider.isActive),
    deleted: Boolean(slider.deleted),
    order: Math.min(1000, Math.max(0, Number(slider.order) || 1)),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'store_sliders', cleanId), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export function subscribeStoreConfig(
  onData: (config: Partial<WebsiteSettings>) => void,
  onError?: (err: unknown) => void
): Unsubscribe {
  const path = 'store_config/public';
  return onSnapshot(
    doc(db, 'store_config', 'public'),
    (snap) => {
      if (snap.exists()) {
        const data = snap.data();
        const { updatedAt: _u, ...rest } = data;
        void _u;
        onData(rest as Partial<WebsiteSettings>);
      }
    },
    (error) => {
      if (onError) onError(error);
      else console.warn('Store config listener warning:', path, error);
    }
  );
}

export function subscribeStoreProducts(
  onData: (items: (Product & { deleted?: boolean })[]) => void,
  onError?: (err: unknown) => void
): Unsubscribe {
  const path = 'store_products';
  return onSnapshot(
    collection(db, path),
    (snapshot) => {
      const items = snapshot.docs.map((d) => {
        const data = d.data();
        const { updatedAt: _u, ...rest } = data;
        void _u;
        return rest as Product & { deleted?: boolean };
      });
      onData(items);
    },
    (error) => {
      if (onError) onError(error);
      else console.warn('Store products listener warning:', path, error);
    }
  );
}

export function subscribeStoreSliders(
  onData: (items: (SliderItem & { deleted?: boolean })[]) => void,
  onError?: (err: unknown) => void
): Unsubscribe {
  const path = 'store_sliders';
  return onSnapshot(
    collection(db, path),
    (snapshot) => {
      const items = snapshot.docs.map((d) => {
        const data = d.data();
        const { updatedAt: _u, ...rest } = data;
        void _u;
        return rest as SliderItem & { deleted?: boolean };
      });
      onData(items);
    },
    (error) => {
      if (onError) onError(error);
      else console.warn('Store sliders listener warning:', path, error);
    }
  );
}

export { GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged };
