import { create } from 'zustand';
import {
  collection,
  addDoc,
  getDocs,
  query,
  where,
  Timestamp,
} from 'firebase/firestore';
import { db } from '../firebase/config';
import { ExamResult, ReligiousExamResult } from '../types';
import { COLLECTIONS } from '../constants';

interface ExamState {
  examResults: ExamResult[];
  religiousResults: ReligiousExamResult[];
  loading: boolean;
  error: string | null;
  fetchExamResults: (studentId?: string, teacherId?: string) => Promise<void>;
  fetchExamResultsByClass: (classId: string) => Promise<void>;
  addExamResult: (data: Omit<ExamResult, 'id' | 'createdAt'>) => Promise<void>;
  fetchReligiousResults: (studentId?: string, hocaId?: string) => Promise<void>;
  addReligiousResult: (data: Omit<ReligiousExamResult, 'id' | 'createdAt'>) => Promise<void>;
}

export const useExamStore = create<ExamState>((set) => ({
  examResults: [],
  religiousResults: [],
  loading: false,
  error: null,

  fetchExamResults: async (studentId, teacherId) => {
    set({ loading: true, error: null });
    try {
      let q;
      if (studentId) {
        q = query(
          collection(db, COLLECTIONS.EXAM_RESULTS),
          where('studentId', '==', studentId)
        );
      } else if (teacherId) {
        q = query(
          collection(db, COLLECTIONS.EXAM_RESULTS),
          where('teacherId', '==', teacherId)
        );
      } else {
        q = query(collection(db, COLLECTIONS.EXAM_RESULTS));
      }
      const snapshot = await getDocs(q);
      const examResults = snapshot.docs
        .map((d) => ({ id: d.id, ...d.data() } as ExamResult))
        .sort((a, b) => {
          const aTime = a.createdAt?.toMillis?.() ?? 0;
          const bTime = b.createdAt?.toMillis?.() ?? 0;
          return bTime - aTime;
        });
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
          where('studentId', '==', sid)
        );
        const snap = await getDocs(q);
        snap.docs.forEach((d) => allResults.push({ id: d.id, ...d.data() } as ExamResult));
      }

      allResults.sort((a, b) => {
        const aTime = a.createdAt?.toMillis?.() ?? 0;
        const bTime = b.createdAt?.toMillis?.() ?? 0;
        return bTime - aTime;
      });

      set({ examResults: allResults, loading: false });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Sonuçlar yüklenemedi';
      set({ error: message, loading: false });
    }
  },

  addExamResult: async (data) => {
    set({ loading: true, error: null });
    try {
      const docRef = await addDoc(collection(db, COLLECTIONS.EXAM_RESULTS), {
        ...data,
        createdAt: Timestamp.now(),
      });

      const newResult: ExamResult = {
        ...data,
        id: docRef.id,
        createdAt: Timestamp.now(),
      };

      set((state) => ({
        examResults: [newResult, ...state.examResults],
        loading: false,
      }));
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Sonuç eklenemedi';
      set({ error: message, loading: false });
    }
  },

  fetchReligiousResults: async (studentId, hocaId) => {
    set({ loading: true, error: null });
    try {
      let q;
      if (studentId) {
        q = query(
          collection(db, COLLECTIONS.RELIGIOUS_EXAM_RESULTS),
          where('studentId', '==', studentId)
        );
      } else if (hocaId) {
        q = query(
          collection(db, COLLECTIONS.RELIGIOUS_EXAM_RESULTS),
          where('hocaId', '==', hocaId)
        );
      } else {
        q = query(collection(db, COLLECTIONS.RELIGIOUS_EXAM_RESULTS));
      }
      const snapshot = await getDocs(q);
      const religiousResults = snapshot.docs
        .map((d) => ({ id: d.id, ...d.data() } as ReligiousExamResult))
        .sort((a, b) => {
          const aTime = a.createdAt?.toMillis?.() ?? 0;
          const bTime = b.createdAt?.toMillis?.() ?? 0;
          return bTime - aTime;
        });
      set({ religiousResults, loading: false });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Dini ders sonuçları yüklenemedi';
      set({ error: message, loading: false });
    }
  },

  addReligiousResult: async (data) => {
    set({ loading: true, error: null });
    try {
      const docRef = await addDoc(collection(db, COLLECTIONS.RELIGIOUS_EXAM_RESULTS), {
        ...data,
        createdAt: Timestamp.now(),
      });

      const newResult: ReligiousExamResult = {
        ...data,
        id: docRef.id,
        createdAt: Timestamp.now(),
      };

      set((state) => ({
        religiousResults: [newResult, ...state.religiousResults],
        loading: false,
      }));
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Dini ders sonucu eklenemedi';
      set({ error: message, loading: false });
    }
  },
}));
