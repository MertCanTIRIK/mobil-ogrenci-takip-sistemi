import { create } from 'zustand';
import {
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  onAuthStateChanged,
  User as FirebaseUser,
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../firebase/config';
import { User } from '../types';
import { COLLECTIONS } from '../constants';

const getFirebaseErrorMessage = (error: unknown): string => {
  if (!(error instanceof Error)) return 'Bir hata oluştu';
  const msg = error.message;
  if (msg.includes('auth/invalid-email')) return 'Geçersiz TC kimlik numarası';
  if (msg.includes('auth/user-disabled')) return 'Bu hesap devre dışı bırakılmış';
  if (msg.includes('auth/user-not-found')) return 'Bu TC ile kayıtlı hesap bulunamadı';
  if (msg.includes('auth/wrong-password')) return 'Şifre yanlış';
  if (msg.includes('auth/invalid-credential')) return 'TC kimlik numarası veya şifre hatalı';
  if (msg.includes('auth/email-already-in-use')) return 'Bu TC ile zaten bir hesap mevcut';
  if (msg.includes('auth/weak-password')) return 'Şifre çok zayıf, en az 6 karakter olmalıdır';
  if (msg.includes('auth/network-request-failed')) return 'İnternet bağlantısı yok';
  if (msg.includes('auth/too-many-requests')) return 'Çok fazla deneme yapıldı, lütfen bekleyin';
  if (msg.includes('auth/operation-not-allowed')) return 'Bu işlem şu an için kullanılamıyor';
  return msg;
};

interface AuthState {
  user: User | null;
  firebaseUser: FirebaseUser | null;
  loading: boolean;
  error: string | null;
  initialized: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  initialize: () => () => void;
  clearError: () => void;
}

let isLoggingIn = false;

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  firebaseUser: null,
  loading: false,
  error: null,
  initialized: false,

  initialize: () => {
    (async () => {
      try {
        await signOut(auth);
      } catch {}
      set({ initialized: true, user: null, firebaseUser: null, loading: false });
    })();

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (isLoggingIn) return;
      if (firebaseUser) {
        try {
          const userDoc = await getDoc(doc(db, COLLECTIONS.USERS, firebaseUser.uid));
          if (userDoc.exists()) {
            set({
              user: { id: userDoc.id, ...userDoc.data() } as User,
              firebaseUser,
              initialized: true,
              loading: false,
            });
          } else {
            set({ user: null, firebaseUser: null, initialized: true, loading: false });
          }
        } catch {
          set({ user: null, firebaseUser: null, initialized: true, loading: false });
        }
      } else {
        set({ user: null, firebaseUser: null, initialized: true, loading: false });
      }
    });
    return unsubscribe;
  },

  login: async (email, password) => {
    isLoggingIn = true;
    set({ loading: true, error: null });
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const userDoc = await getDoc(doc(db, COLLECTIONS.USERS, userCredential.user.uid));
      if (userDoc.exists()) {
        set({
          user: { id: userDoc.id, ...userDoc.data() } as User,
          firebaseUser: userCredential.user,
          loading: false,
        });
      } else {
        throw new Error('Kullanıcı profili bulunamadı');
      }
    } catch (error: unknown) {
      set({ error: getFirebaseErrorMessage(error), loading: false });
      throw error;
    } finally {
      isLoggingIn = false;
    }
  },

  logout: async () => {
    set({ loading: true });
    try {
      await signOut(auth);
      set({ user: null, firebaseUser: null, loading: false });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Çıkış başarısız';
      set({ error: message, loading: false });
    }
  },

  resetPassword: async (email) => {
    set({ loading: true, error: null });
    try {
      await sendPasswordResetEmail(auth, email);
      set({ loading: false });
    } catch (error: unknown) {
      set({ error: getFirebaseErrorMessage(error), loading: false });
      throw error;
    }
  },

  clearError: () => set({ error: null }),
}));
