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

interface StudentState {
  students: User[];
  loading: boolean;
  error: string | null;
  fetchStudents: (schoolId?: string, classId?: string) => Promise<void>;
  fetchStudentsByParent: (parentId: string) => Promise<void>;
  deleteStudent: (id: string) => Promise<void>;
}

export const useStudentStore = create<StudentState>((set) => ({
  students: [],
  loading: false,
  error: null,

  fetchStudents: async (schoolId, classId) => {
    set({ loading: true, error: null });
    try {
      const constraints: QueryConstraint[] = [where('role', '==', 'student')];
      if (schoolId) constraints.push(where('schoolId', '==', schoolId));
      if (classId) constraints.push(where('classIds', 'array-contains', classId));

      const q = query(collection(db, COLLECTIONS.USERS), ...constraints);
      const snapshot = await getDocs(q);
      const students = snapshot.docs
        .map((d) => ({ id: d.id, ...d.data() } as User))
        .sort((a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0));

      set({ students, loading: false });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Öğrenciler yüklenemedi';
      set({ error: message, loading: false });
    }
  },

  fetchStudentsByParent: async (parentId) => {
    set({ loading: true, error: null });
    try {
      const q = query(
        collection(db, COLLECTIONS.USERS),
        where('role', '==', 'student'),
        where('parentId', '==', parentId)
      );
      const snapshot = await getDocs(q);
      const students = snapshot.docs
        .map((d) => ({ id: d.id, ...d.data() } as User))
        .sort((a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0));

      set({ students, loading: false });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Öğrenciler yüklenemedi';
      set({ error: message, loading: false });
    }
  },

  deleteStudent: async (id) => {
    set({ loading: true, error: null });
    try {
      await deleteDoc(doc(db, COLLECTIONS.USERS, id));
      set((state) => ({
        students: state.students.filter((s) => s.id !== id),
        loading: false,
      }));
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Öğrenci silinemedi';
      set({ error: message, loading: false });
    }
  },
}));
