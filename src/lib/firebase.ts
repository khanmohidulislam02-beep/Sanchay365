import { initializeApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  getAuth,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { EntriesMap, LanguageConfig, SavingsEntry, UserSettings } from '../types';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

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
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.toLowerCase().includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

export async function signInWithGoogle() {
  return signInWithPopup(auth, googleProvider);
}

export async function signOutUser() {
  return signOut(auth);
}

function sanitizeId(id: string): string {
  return id.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 40) || 'custom';
}

function sanitizeOverrides(overrides: Record<string, string>): Record<string, string> {
  const out: Record<string, string> = {};
  let count = 0;
  for (const [k, v] of Object.entries(overrides ?? {})) {
    if (count >= 60) break;
    if (typeof v === 'string' && v.trim().length > 0 && /^[a-zA-Z0-9_]+$/.test(k)) {
      out[k] = v.trim().slice(0, 120);
      count += 1;
    }
  }
  return out;
}

export async function fetchUserProfile(uid: string): Promise<UserSettings | null> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      planMode: data.planMode === 'fixed' ? 'fixed' : 'progressive',
      baseAmount: Math.max(1, Math.min(1000000, Number(data.baseAmount) || 1)),
      fixedAmount: Math.max(1, Math.min(10000000, Number(data.fixedAmount) || 100)),
      currencyCode: ['BDT', 'INR', 'USD', 'EUR', 'GBP'].includes(data.currencyCode)
        ? data.currencyCode
        : 'BDT',
      startDate:
        typeof data.startDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(data.startDate)
          ? data.startDate
          : `${new Date().getFullYear()}-01-01`,
      activeLanguageId:
        typeof data.activeLanguageId === 'string' && data.activeLanguageId.length > 0
          ? data.activeLanguageId
          : 'en',
      numeralSystem: data.numeralSystem === 'bn' ? 'bn' : 'en',
      theme: data.theme === 'dark' ? 'dark' : 'light',
      showBalanceTap: typeof data.showBalanceTap === 'boolean' ? data.showBalanceTap : true,
      profileStatus: typeof data.profileStatus === 'string' ? data.profileStatus.slice(0, 140) : '',
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveUserProfile(
  uid: string,
  settings: UserSettings,
  isCreate = false
): Promise<void> {
  const path = `users/${uid}`;
  const ref = doc(db, 'users', uid);
  const safePayload = {
    planMode: settings.planMode === 'fixed' ? 'fixed' : 'progressive',
    baseAmount: Math.max(1, Math.min(1000000, Number(settings.baseAmount) || 1)),
    fixedAmount: Math.max(1, Math.min(10000000, Number(settings.fixedAmount) || 100)),
    currencyCode: settings.currencyCode,
    startDate: settings.startDate,
    activeLanguageId: sanitizeId(settings.activeLanguageId),
    numeralSystem: settings.numeralSystem === 'bn' ? 'bn' : 'en',
    theme: settings.theme === 'dark' ? 'dark' : 'light',
    showBalanceTap: settings.showBalanceTap !== false,
    profileStatus: String(settings.profileStatus ?? '').slice(0, 140),
  };

  try {
    if (isCreate) {
      await setDoc(ref, {
        ownerId: uid,
        ...safePayload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      const existing = await getDoc(ref);
      if (!existing.exists()) {
        await setDoc(ref, {
          ownerId: uid,
          ...safePayload,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } else {
        await updateDoc(ref, {
          ...safePayload,
          updatedAt: serverTimestamp(),
        });
      }
    }
  } catch (error) {
    handleFirestoreError(error, isCreate ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function fetchUserEntries(uid: string): Promise<EntriesMap> {
  const path = `users/${uid}/entries`;
  try {
    const q = query(
      collection(db, 'users', uid, 'entries'),
      where('ownerId', '==', uid),
      limit(400)
    );
    const snap = await getDocs(q);
    const result: EntriesMap = {};
    snap.forEach((docSnap) => {
      const data = docSnap.data();
      const day = Math.floor(Number(data.day));
      if (day >= 1 && day <= 365) {
        const updatedMs =
          data.updatedAt && typeof data.updatedAt.toMillis === 'function'
            ? data.updatedAt.toMillis()
            : undefined;
        result[day] = {
          day,
          saved: Boolean(data.saved),
          amount: Math.max(0, Math.min(100000000, Number(data.amount) || 0)),
          note: typeof data.note === 'string' ? data.note.slice(0, 240) : '',
          savedAt: typeof data.savedAt === 'string' ? data.savedAt.slice(0, 25) : '',
          ...(typeof updatedMs === 'number' && Number.isFinite(updatedMs)
            ? { paidAtMs: updatedMs }
            : {}),
        };
      }
    });
    return result;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveUserEntry(uid: string, entry: SavingsEntry): Promise<void> {
  const day = Math.max(1, Math.min(365, Math.floor(entry.day)));
  const dayKey = `day_${day}`;
  const path = `users/${uid}/entries/${dayKey}`;
  const ref = doc(db, 'users', uid, 'entries', dayKey);
  const payload = {
    saved: Boolean(entry.saved),
    amount: Math.max(0, Math.min(100000000, Number(entry.amount) || 0)),
    note: String(entry.note ?? '').slice(0, 240),
    savedAt: String(entry.savedAt ?? '').slice(0, 25),
    updatedAt: serverTimestamp(),
  };

  try {
    const existing = await getDoc(ref);
    if (existing.exists()) {
      await updateDoc(ref, payload);
    } else {
      await setDoc(ref, {
        ownerId: uid,
        day,
        ...payload,
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function clearAllUserEntries(uid: string): Promise<void> {
  const path = `users/${uid}/entries`;
  try {
    const q = query(
      collection(db, 'users', uid, 'entries'),
      where('ownerId', '==', uid),
      limit(400)
    );
    const snap = await getDocs(q);
    if (snap.empty) return;
    const docs = snap.docs;
    for (let i = 0; i < docs.length; i += 400) {
      const batch = writeBatch(db);
      docs.slice(i, i + 400).forEach((d) => batch.delete(d.ref));
      await batch.commit();
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function batchUploadEntries(uid: string, entries: EntriesMap): Promise<void> {
  const list = Object.values(entries).filter((e) => e.day >= 1 && e.day <= 365);
  if (list.length === 0) return;
  const path = `users/${uid}/entries`;
  try {
    for (let i = 0; i < list.length; i += 350) {
      const batch = writeBatch(db);
      for (const entry of list.slice(i, i + 350)) {
        const day = Math.floor(entry.day);
        const ref = doc(db, 'users', uid, 'entries', `day_${day}`);
        batch.set(ref, {
          ownerId: uid,
          day,
          saved: Boolean(entry.saved),
          amount: Math.max(0, Math.min(100000000, Number(entry.amount) || 0)),
          note: String(entry.note ?? '').slice(0, 240),
          savedAt: String(entry.savedAt ?? '').slice(0, 25),
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchUserLanguages(uid: string): Promise<LanguageConfig[]> {
  const path = `users/${uid}/languages`;
  try {
    const q = query(
      collection(db, 'users', uid, 'languages'),
      where('ownerId', '==', uid),
      limit(30)
    );
    const snap = await getDocs(q);
    const langs: LanguageConfig[] = [];
    snap.forEach((docSnap) => {
      const d = docSnap.data();
      if (d.langId && d.langId !== 'en') {
        langs.push({
          id: String(d.langId),
          name: String(d.name ?? ''),
          nativeName: String(d.nativeName ?? ''),
          code: String(d.code ?? ''),
          direction: d.direction === 'rtl' ? 'rtl' : 'ltr',
          baseLocale: ['en', 'bn', 'hi', 'es', 'fr', 'ar', 'pt', 'id'].includes(d.baseLocale)
            ? d.baseLocale
            : 'en',
          overrides: d.overrides && typeof d.overrides === 'object' ? d.overrides : {},
        });
      }
    });
    return langs;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveUserLanguage(uid: string, lang: LanguageConfig): Promise<void> {
  if (lang.id === 'en') return; // English is locked
  const langId = sanitizeId(lang.id);
  const path = `users/${uid}/languages/${langId}`;
  const ref = doc(db, 'users', uid, 'languages', langId);
  const body = {
    name: lang.name.trim().slice(0, 48),
    nativeName: lang.nativeName.trim().slice(0, 48),
    code: sanitizeId(lang.code).slice(0, 12),
    direction: lang.direction === 'rtl' ? 'rtl' : 'ltr',
    baseLocale: lang.baseLocale,
    overrides: sanitizeOverrides(lang.overrides),
    updatedAt: serverTimestamp(),
  };

  try {
    const existing = await getDoc(ref);
    if (existing.exists()) {
      await updateDoc(ref, body);
    } else {
      await setDoc(ref, {
        ownerId: uid,
        langId,
        ...body,
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteUserLanguage(uid: string, langId: string): Promise<void> {
  if (langId === 'en') return; // English is locked
  const safeId = sanitizeId(langId);
  const path = `users/${uid}/languages/${safeId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'languages', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
