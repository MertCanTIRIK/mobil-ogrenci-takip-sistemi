import { create } from 'zustand';
import {
  collection,
  addDoc,
  getDocs,
  query,
  where,
  orderBy,
  Timestamp,
} from 'firebase/firestore';
import { db } from '../firebase/config';
import { ExamResult } from '../types';
import { COLLECTIONS } from '../constants';

interface ExamState {
  examResults: ExamResult[];
  loading: boolean;
  error: string | null;
  fetchExamResults: (studentId?: string) => Promise<void>;
  fetchExamResultsByClass: (classId: string) => Promise<void>;
  addExamResult: (data: Omit<ExamResult, 'id' | 'createdAt'>) => Promise<void>;
}

export const useExamStore = create<ExamState>((set) => ({
  examResults: [],
  loading: false,
  error: null,

  fetchExamResults: async (studentId) => {
    set({ loading: true, error: null });
    try {
      let q;
      if (studentId) {
        q = query(
          collection(db, COLLECTIONS.EXAM_RESULTS),
          where('studentId', '==', studentId),
          orderBy('createdAt', 'desc')
        );
      } else {
        q = query(collection(db, COLLECTIONS.EXAM_RESULTS), orderBy('createdAt', 'desc'));
      }
      const snapshot = await getDocs(q);
      const examResults = snapshot.docs.map((d) => ({ id: d.id, ...d.data() } as ExamResult));
      set({ examResults, loading: false });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Sonuçlar yüklenemedi';
      set({ error: message, loading: false });
    }
  },

  fetchExamResultsByClass: async (classId) => {
    set({ loading: true, error: null });
    try {
      const studentsQuery = query(
        collection(db, COLLECTIONS.STUDENTS),
        where('classId', '==', classId)
      );
      const studentsSnapshot = await getDocs(studentsQuery);
      const studentIds = studentsSnapshot.docs.map((d) => d.id);

      if (studentIds.length === 0) {
        set({ examResults: [], loading: false });
        return;
      }

      const allResults: ExamResult[] = [];
      for (const sid of studentIds) {
        const q = query(
          collection(db, COLLECTIONS.EXAM_RESULTS),
          where('studentId', '==', sid),
          orderBy('createdAt', 'desc')
        );
        const snap = await getDocs(q);
        snap.docs.forEach((d) => allResults.push({ id: d.id, ...d.data() } as ExamResult));
      }

      set({ examResults: allResults, loading: false });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Sonuçlar yüklenemedi';
      set({ error: message, loading: false });
    }
  },

  addExamResult: async (data) => {
    set({ loading: true, error: null });
    try {
      await addDoc(collection(db, COLLECTIONS.EXAM_RESULTS), {
        ...data,
        createdAt: Timestamp.now(),
      });
      const q = query(
        collection(db, COLLECTIONS.EXAM_RESULTS),
        where('studentId', '==', data.studentId),
        orderBy('createdAt', 'desc')
      );
      const snapshot = await getDocs(q);
      const examResults = snapshot.docs.map((d) => ({ id: d.id, ...d.data() } as ExamResult));
      set({ examResults, loading: false });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Sonuç eklenemedi';
      set({ error: message, loading: false });
    }
  },
}));
