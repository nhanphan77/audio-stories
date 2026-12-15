import { createSignal } from 'solid-js';
import {
  onAuthStateChanged,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  signOut as firebaseSignOut,
  type User,
} from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { auth, db, googleProvider } from '../lib/firebase';
import { setActiveUserId, loadCloudHistory } from './playerStore';

const [user, setUser] = createSignal<User | null>(null);
const [authLoading, setAuthLoading] = createSignal(true);

const SERVICE_UNAVAILABLE_MSG = 'Hệ thống đăng nhập đang tạm bảo trì. Vui lòng thử lại sau.';

async function syncUserProfile(u: User) {
  if (!db) return;
  await setDoc(
    doc(db, 'users', u.uid),
    {
      uid: u.uid,
      email: u.email || '',
      displayName: u.displayName || '',
      photoURL: u.photoURL || '',
      lastLoginAt: Date.now(),
    },
    { merge: true }
  ).catch(() => {});
}

export function initAuth() {
  if (!auth) {
    setAuthLoading(false);
    return;
  }

  onAuthStateChanged(auth, (u) => {
    setUser(u);
    setActiveUserId(u?.uid ?? null);
    if (u) {
      syncUserProfile(u);
      loadCloudHistory(u.uid);
    }
    setAuthLoading(false);
  });
}

export async function signInWithGoogle() {
  if (!auth) throw new Error(SERVICE_UNAVAILABLE_MSG);
  await signInWithPopup(auth, googleProvider);
}

export async function signInWithEmail(email: string, password: string) {
  if (!auth) throw new Error(SERVICE_UNAVAILABLE_MSG);
  await signInWithEmailAndPassword(auth, email, password);
}

export async function signUpWithEmail(email: string, password: string, fullName: string) {
  if (!auth) throw new Error(SERVICE_UNAVAILABLE_MSG);
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  if (fullName.trim()) {
    await updateProfile(cred.user, { displayName: fullName.trim() });
    const updatedUser = { ...cred.user, displayName: fullName.trim() } as User;
    setUser(updatedUser);
    await syncUserProfile(updatedUser);
  }
}

export async function signOut() {
  if (!auth) return;
  await firebaseSignOut(auth);
  setUser(null);
  setActiveUserId(null);
}

export { user, authLoading };