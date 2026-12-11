import { create } from 'zustand';
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  getDocs,
  query,
  Timestamp,
} from 'firebase/firestore';
import { db } from '../firebase/config';
import { School } from '../types';
import { COLLECTIONS } from '../constants';

interface SchoolState {
  schools: School[];
  loading: boolean;
  error: string | null;
  fetchSchools: () => Promise<void>;
  addSchool: (name: string) => Promise<void>;
  updateSchool: (id: string, name: string) => Promise<void>;
  deleteSchool: (id: string) => Promise<void>;
}

export const useSchoolStore = create<SchoolState>((set) => ({
  schools: [],
  loading: false,
  error: null,

  fetchSchools: async () => {
    set({ loading: true, error: null });
    try {
      const q = query(collection(db, COLLECTIONS.SCHOOLS));
      const snapshot = await getDocs(q);
      const schools = snapshot.docs
        .map((d) => ({ id: d.id, ...d.data() } as School))
        .sort((a, b) => {
          const aTime = a.createdAt?.toMillis?.() ?? 0;
          const bTime = b.createdAt?.toMillis?.() ?? 0;
          return bTime - aTime;
        });
      set({ schools, loading: false });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Kurumlar yüklenemedi';
      set({ error: message, loading: false });
    }
  },

  addSchool: async (name) => {
    set({ loading: true, error: null });
    try {
      const docRef = await addDoc(collection(db, COLLECTIONS.SCHOOLS), {
        name,
        createdAt: Timestamp.now(),
      });

      const newSchool: School = {
        id: docRef.id,
        name,
        createdAt: Timestamp.now(),
      };

      set((state) => ({
        schools: [newSchool, ...state.schools],
        loading: false,
      }));
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Kurum eklenemedi';
      set({ error: message, loading: false });
      throw error;
    }
  },

  updateSchool: async (id, name) => {
    set({ loading: true, error: null });
    try {
      await updateDoc(doc(db, COLLECTIONS.SCHOOLS, id), { name });
      set((state) => ({
        schools: state.schools.map((s) => (s.id === id ? { ...s, name } : s)),
        loading: false,
      }));
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Kurum güncellenemedi';
      set({ error: message, loading: false });
      throw error;
    }
  },

  deleteSchool: async (id) => {
    set({ loading: true, error: null });
    try {
      await deleteDoc(doc(db, COLLECTIONS.SCHOOLS, id));
      set((state) => ({
        schools: state.schools.filter((s) => s.id !== id),
        loading: false,
      }));
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Kurum silinemedi';
      set({ error: message, loading: false });
      throw error;
    }
  },
}));
