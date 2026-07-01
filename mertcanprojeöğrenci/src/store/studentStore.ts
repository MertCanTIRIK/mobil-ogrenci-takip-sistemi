import { create } from 'zustand';
import {
  collection,
  getDocs,
  query,
  where,
  doc,
  deleteDoc,
  getDoc,
} from 'firebase/firestore';
import { db } from '../firebase/config';
import { Student, User } from '../types';
import { COLLECTIONS } from '../constants';

interface StudentWithUser extends Student {
  user?: User;
}

interface StudentState {
  students: StudentWithUser[];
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
      const constraints = [];
      if (schoolId) constraints.push(where('schoolId', '==', schoolId));
      if (classId) constraints.push(where('classId', '==', classId));

      const q = query(collection(db, COLLECTIONS.STUDENTS), ...constraints);
      const snapshot = await getDocs(q);
      const students: StudentWithUser[] = [];

      for (const d of snapshot.docs) {
        const student = { id: d.id, ...d.data() } as Student;
        const userDoc = await getDoc(doc(db, COLLECTIONS.USERS, student.userId));
        students.push({
          ...student,
          user: userDoc.exists() ? ({ id: userDoc.id, ...userDoc.data() } as User) : undefined,
        });
      }

      students.sort((a, b) => {
        const aTime = a.createdAt?.toMillis?.() ?? 0;
        const bTime = b.createdAt?.toMillis?.() ?? 0;
        return bTime - aTime;
      });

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
        collection(db, COLLECTIONS.STUDENTS),
        where('parentId', '==', parentId)
      );
      const snapshot = await getDocs(q);
      const students: StudentWithUser[] = [];

      for (const d of snapshot.docs) {
        const student = { id: d.id, ...d.data() } as Student;
        const userDoc = await getDoc(doc(db, COLLECTIONS.USERS, student.userId));
        students.push({
          ...student,
          user: userDoc.exists() ? ({ id: userDoc.id, ...userDoc.data() } as User) : undefined,
        });
      }

      set({ students, loading: false });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Öğrenciler yüklenemedi';
      set({ error: message, loading: false });
    }
  },

  deleteStudent: async (id) => {
    set({ loading: true, error: null });
    try {
      await deleteDoc(doc(db, COLLECTIONS.STUDENTS, id));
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
