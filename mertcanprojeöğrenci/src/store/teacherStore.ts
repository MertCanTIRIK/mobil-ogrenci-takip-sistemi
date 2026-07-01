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
        .sort((a, b) => {
          const aTime = a.createdAt?.toMillis?.() ?? 0;
          const bTime = b.createdAt?.toMillis?.() ?? 0;
          return bTime - aTime;
        });
      set({ teachers, loading: false });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Hocalar yüklenemedi';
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
      const message = error instanceof Error ? error.message : 'Hoca silinemedi';
      set({ error: message, loading: false });
    }
  },
}));
