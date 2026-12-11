import { create } from 'zustand';
import {
  collection,
  getDocs,
  query,
  where,
  doc,
  deleteDoc,
  QueryConstraint,
} from 'firebase/firestore';
import { db } from '../firebase/config';
import { User } from '../types';
import { COLLECTIONS } from '../constants';

interface TeacherState {
  teachers: User[];
  loading: boolean;
  error: string | null;
  fetchTeachers: (schoolId?: string) => Promise<void>;
  fetchByRole: (role: 'teacher' | 'hoca', schoolId?: string) => Promise<void>;
  deleteTeacher: (id: string) => Promise<void>;
}

export const useTeacherStore = create<TeacherState>((set) => ({
  teachers: [],
  loading: false,
  error: null,

  fetchTeachers: async (schoolId) => {
    set({ loading: true, error: null });
    try {
      const constraints: QueryConstraint[] = [where('role', 'in', ['teacher', 'hoca'])];
      if (schoolId) constraints.push(where('schoolId', '==', schoolId));

      const q = query(collection(db, COLLECTIONS.USERS), ...constraints);
      const snapshot = await getDocs(q);
      const teachers = snapshot.docs
        .map((d) => ({ id: d.id, ...d.data() } as User))
        .sort((a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0));
      set({ teachers, loading: false });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Yüklenemedi';
      set({ error: message, loading: false });
    }
  },

  fetchByRole: async (role, schoolId) => {
    set({ loading: true, error: null });
    try {
      const constraints: QueryConstraint[] = [where('role', '==', role)];
      if (schoolId) constraints.push(where('schoolId', '==', schoolId));

      const q = query(collection(db, COLLECTIONS.USERS), ...constraints);
      const snapshot = await getDocs(q);
      const teachers = snapshot.docs
        .map((d) => ({ id: d.id, ...d.data() } as User))
        .sort((a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0));
      set({ teachers, loading: false });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Yüklenemedi';
      set({ error: message, loading: false });
    }
  },

  deleteTeacher: async (id) => {
    set({ loading: true, error: null });
    try {
      await deleteDoc(doc(db, COLLECTIONS.USERS, id));
      set((state) => ({
        teachers: state.teachers.filter((t) => t.id !== id),
        loading: false,
      }));
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Silinemedi';
      set({ error: message, loading: false });
    }
  },
}));
