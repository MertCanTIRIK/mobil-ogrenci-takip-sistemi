import { create } from 'zustand';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  onAuthStateChanged,
  User as FirebaseUser,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  setDoc,
  query,
  where,
  getDocs,
  collection,
  Timestamp,
} from 'firebase/firestore';
import { auth, db } from '../firebase/config';
import { User, ActivationCode } from '../types';
import { COLLECTIONS } from '../constants';
import AsyncStorage from '@react-native-async-storage/async-storage';

const getFirebaseErrorMessage = (error: unknown): string => {
  if (!(error instanceof Error)) return 'Bir hata oluştu';
  const msg = error.message;
  if (msg.includes('auth/invalid-email')) return 'Geçersiz e-posta adresi';
  if (msg.includes('auth/user-disabled')) return 'Bu hesap devre dışı bırakılmış';
  if (msg.includes('auth/user-not-found')) return 'Bu e-posta ile kayıtlı hesap bulunamadı';
  if (msg.includes('auth/wrong-password')) return 'Şifre yanlış';
  if (msg.includes('auth/invalid-credential')) return 'E-posta veya şifre hatalı';
  if (msg.includes('auth/email-already-in-use')) return 'Bu e-posta adresi zaten kullanılıyor';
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
  register: (
    email: string,
    password: string,
    fullName: string,
    phone: string,
    activationCode: string
  ) => Promise<void>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  initialize: () => () => void;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  firebaseUser: null,
  loading: false,
  error: null,
  initialized: false,

  initialize: () => {
    signOut(auth).catch(() => {});
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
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
        await AsyncStorage.setItem('@last_email', email);
      } else {
        throw new Error('Kullanıcı profili bulunamadı');
      }
    } catch (error: unknown) {
      set({ error: getFirebaseErrorMessage(error), loading: false });
      throw error;
    }
  },

  register: async (email, password, fullName, phone, activationCode) => {
    set({ loading: true, error: null });
    try {
      const codesQuery = query(
        collection(db, COLLECTIONS.ACTIVATION_CODES),
        where('code', '==', activationCode),
        where('used', '==', false)
      );
      const codesSnapshot = await getDocs(codesQuery);

      if (codesSnapshot.empty) {
        throw new Error('Geçersiz veya kullanılmış aktivasyon kodu');
      }

      const codeDoc = codesSnapshot.docs[0];
      const codeData = codeDoc.data() as ActivationCode;

      if (codeData.expireDate.toDate() < new Date()) {
        throw new Error('Aktivasyon kodunun süresi dolmuş');
      }

      const userCredential = await createUserWithEmailAndPassword(auth, email, password);

      const userData: Omit<User, 'id'> = {
        schoolId: codeData.schoolId,
        classId: codeData.classId,
        role: codeData.role,
        fullName,
        email,
        phone,
        profilePhoto: '',
        ...(codeData.brans ? { brans: codeData.brans } : {}),
        ...(codeData.seviye ? { seviye: codeData.seviye } : {}),
        createdAt: Timestamp.now(),
      };

      await setDoc(doc(db, COLLECTIONS.USERS, userCredential.user.uid), userData);

      if (codeData.role === 'student') {
        await setDoc(doc(db, COLLECTIONS.STUDENTS, userCredential.user.uid), {
          userId: userCredential.user.uid,
          schoolId: codeData.schoolId,
          classId: codeData.classId,
          parentId: '',
          createdAt: Timestamp.now(),
        });
      }

      await setDoc(doc(db, COLLECTIONS.ACTIVATION_CODES, codeDoc.id), {
        ...codeData,
        used: true,
      });

      set({
        user: { id: userCredential.user.uid, ...userData } as User,
        firebaseUser: userCredential.user,
        loading: false,
      });
    } catch (error: unknown) {
      const msg = error instanceof Error && error.message.includes('auth/')
        ? getFirebaseErrorMessage(error)
        : error instanceof Error ? error.message : 'Kayıt başarısız';
      set({ error: msg, loading: false });
      throw error;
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
