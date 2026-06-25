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
import { StudentEvaluation, ClassEvaluation } from '../types';
import { COLLECTIONS } from '../constants';

interface EvaluationState {
  studentEvaluations: StudentEvaluation[];
  classEvaluations: ClassEvaluation[];
  loading: boolean;
  error: string | null;
  fetchStudentEvaluations: (studentId: string) => Promise<void>;
  fetchClassEvaluations: (classId: string) => Promise<void>;
  addStudentEvaluation: (data: Omit<StudentEvaluation, 'id' | 'createdAt'>) => Promise<void>;
  addClassEvaluation: (data: Omit<ClassEvaluation, 'id' | 'createdAt'>) => Promise<void>;
}

export const useEvaluationStore = create<EvaluationState>((set) => ({
  studentEvaluations: [],
  classEvaluations: [],
  loading: false,
  error: null,

  fetchStudentEvaluations: async (studentId) => {
    set({ loading: true, error: null });
    try {
      const q = query(
        collection(db, COLLECTIONS.STUDENT_EVALUATIONS),
        where('studentId', '==', studentId),
        orderBy('createdAt', 'desc')
      );
      const snapshot = await getDocs(q);
      const evals = snapshot.docs.map(
        (d) => ({ id: d.id, ...d.data() } as StudentEvaluation)
      );
      set({ studentEvaluations: evals, loading: false });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Değerlendirmeler yüklenemedi';
      set({ error: message, loading: false });
    }
  },

  fetchClassEvaluations: async (classId) => {
    set({ loading: true, error: null });
    try {
      const q = query(
        collection(db, COLLECTIONS.CLASS_EVALUATIONS),
        where('classId', '==', classId),
        orderBy('createdAt', 'desc')
      );
      const snapshot = await getDocs(q);
      const evals = snapshot.docs.map(
        (d) => ({ id: d.id, ...d.data() } as ClassEvaluation)
      );
      set({ classEvaluations: evals, loading: false });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Değerlendirmeler yüklenemedi';
      set({ error: message, loading: false });
    }
  },

  addStudentEvaluation: async (data) => {
    set({ loading: true, error: null });
    try {
      await addDoc(collection(db, COLLECTIONS.STUDENT_EVALUATIONS), {
        ...data,
        createdAt: Timestamp.now(),
      });
      const q = query(
        collection(db, COLLECTIONS.STUDENT_EVALUATIONS),
        where('studentId', '==', data.studentId),
        orderBy('createdAt', 'desc')
      );
      const snapshot = await getDocs(q);
      const evals = snapshot.docs.map(
        (d) => ({ id: d.id, ...d.data() } as StudentEvaluation)
      );
      set({ studentEvaluations: evals, loading: false });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Değerlendirme eklenemedi';
      set({ error: message, loading: false });
    }
  },

  addClassEvaluation: async (data) => {
    set({ loading: true, error: null });
    try {
      await addDoc(collection(db, COLLECTIONS.CLASS_EVALUATIONS), {
        ...data,
        createdAt: Timestamp.now(),
      });
      const q = query(
        collection(db, COLLECTIONS.CLASS_EVALUATIONS),
        where('classId', '==', data.classId),
        orderBy('createdAt', 'desc')
      );
      const snapshot = await getDocs(q);
      const evals = snapshot.docs.map(
        (d) => ({ id: d.id, ...d.data() } as ClassEvaluation)
      );
      set({ classEvaluations: evals, loading: false });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Değerlendirme eklenemedi';
      set({ error: message, loading: false });
    }
  },
}));
