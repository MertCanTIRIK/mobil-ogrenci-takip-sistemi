import { create } from 'zustand';
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  getDocs,
  query,
  where,
  Timestamp,
} from 'firebase/firestore';
import { db } from '../firebase/config';
import { Class, ClassType } from '../types';
import { COLLECTIONS } from '../constants';

interface ClassState {
  classes: Class[];
  loading: boolean;
  error: string | null;
  fetchClasses: (schoolId?: string) => Promise<void>;
  addClass: (data: { name: string; grade: string; schoolId: string; type: ClassType }) => Promise<void>;
  updateClass: (id: string, data: { name: string; grade: string }) => Promise<void>;
  deleteClass: (id: string) => Promise<void>;
}

export const useClassStore = create<ClassState>((set) => ({
  classes: [],
  loading: false,
  error: null,

  fetchClasses: async (schoolId) => {
    set({ loading: true, error: null });
    try {
      let q;
      if (schoolId) {
        q = query(
          collection(db, COLLECTIONS.CLASSES),
          where('schoolId', '==', schoolId)
        );
      } else {
        q = query(collection(db, COLLECTIONS.CLASSES));
      }
      const snapshot = await getDocs(q);
      const classes = snapshot.docs
        .map((d) => ({ id: d.id, ...d.data() } as Class))
        .sort((a, b) => {
          const aTime = a.createdAt?.toMillis?.() ?? 0;
          const bTime = b.createdAt?.toMillis?.() ?? 0;
          return bTime - aTime;
        });
      set({ classes, loading: false });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Sınıflar yüklenemedi';
      set({ error: message, loading: false });
    }
  },

  addClass: async (data) => {
    set({ loading: true, error: null });
    try {
      const docRef = await addDoc(collection(db, COLLECTIONS.CLASSES), {
        ...data,
        createdAt: Timestamp.now(),
      });

      const newClass: Class = {
        id: docRef.id,
        name: data.name,
        grade: data.grade,
        schoolId: data.schoolId,
        type: data.type,
        createdAt: Timestamp.now(),
      };

      set((state) => ({
        classes: [newClass, ...state.classes],
        loading: false,
      }));
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Sınıf eklenemedi';
      set({ error: message, loading: false });
      throw error;
    }
  },

  updateClass: async (id, data) => {
    set({ loading: true, error: null });
    try {
      await updateDoc(doc(db, COLLECTIONS.CLASSES, id), data);
      set((state) => ({
        classes: state.classes.map((c) => (c.id === id ? { ...c, ...data } : c)),
        loading: false,
      }));
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Sınıf güncellenemedi';
      set({ error: message, loading: false });
      throw error;
    }
  },

  deleteClass: async (id) => {
    set({ loading: true, error: null });
    try {
      await deleteDoc(doc(db, COLLECTIONS.CLASSES, id));
      set((state) => ({
        classes: state.classes.filter((c) => c.id !== id),
        loading: false,
      }));
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Sınıf silinemedi';
      set({ error: message, loading: false });
      throw error;
    }
  },
}));
