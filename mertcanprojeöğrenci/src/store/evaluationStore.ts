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
import { StudentEvaluation, ClassEvaluation } from '../types';
import { COLLECTIONS } from '../constants';

interface EvaluationState {
  studentEvaluations: StudentEvaluation[];
  classEvaluations: ClassEvaluation[];
  loading: boolean;
  error: string | null;
  fetchStudentEvaluations: (studentId: string, teacherId?: string) => Promise<void>;
  fetchClassEvaluations: (classId: string, teacherId?: string) => Promise<void>;
  addStudentEvaluation: (data: Omit<StudentEvaluation, 'id' | 'createdAt'>) => Promise<void>;
  addClassEvaluation: (data: Omit<ClassEvaluation, 'id' | 'createdAt'>) => Promise<void>;
}

export const useEvaluationStore = create<EvaluationState>((set) => ({
  studentEvaluations: [],
  classEvaluations: [],
  loading: false,
  error: null,

  fetchStudentEvaluations: async (studentId, teacherId) => {
    set({ loading: true, error: null });
    try {
      const q = query(
        collection(db, COLLECTIONS.STUDENT_EVALUATIONS),
        where('studentId', '==', studentId)
      );
      const snapshot = await getDocs(q);
      let evals = snapshot.docs
        .map((d) => ({ id: d.id, ...d.data() } as StudentEvaluation))
        .sort((a, b) => {
          const aTime = a.createdAt?.toMillis?.() ?? 0;
          const bTime = b.createdAt?.toMillis?.() ?? 0;
          return bTime - aTime;
        });
      // Eğer teacherId verilmişse sadece o öğretmenin girdiği değerlendirmeleri göster
      if (teacherId) {
        evals = evals.filter((e) => e.teacherId === teacherId);
      }
      set({ studentEvaluations: evals, loading: false });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Değerlendirmeler yüklenemedi';
      set({ error: message, loading: false });
    }
  },

  fetchClassEvaluations: async (classId, teacherId) => {
    set({ loading: true, error: null });
    try {
      const q = query(
        collection(db, COLLECTIONS.CLASS_EVALUATIONS),
        where('classId', '==', classId)
      );
      const snapshot = await getDocs(q);
      let evals = snapshot.docs
        .map((d) => ({ id: d.id, ...d.data() } as ClassEvaluation))
        .sort((a, b) => {
          const aTime = a.createdAt?.toMillis?.() ?? 0;
          const bTime = b.createdAt?.toMillis?.() ?? 0;
          return bTime - aTime;
        });
      // Eğer teacherId verilmişse sadece o öğretmenin girdiği değerlendirmeleri göster
      if (teacherId) {
        evals = evals.filter((e) => e.teacherId === teacherId);
      }
      set({ classEvaluations: evals, loading: false });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Değerlendirmeler yüklenemedi';
      set({ error: message, loading: false });
    }
  },

  addStudentEvaluation: async (data) => {
    set({ loading: true, error: null });
    try {
      const docRef = await addDoc(collection(db, COLLECTIONS.STUDENT_EVALUATIONS), {
        ...data,
        createdAt: Timestamp.now(),
      });

      const newEval: StudentEvaluation = {
        ...data,
        id: docRef.id,
        createdAt: Timestamp.now(),
      };

      set((state) => ({
        studentEvaluations: [newEval, ...state.studentEvaluations],
        loading: false,
      }));
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Değerlendirme eklenemedi';
      set({ error: message, loading: false });
    }
  },

  addClassEvaluation: async (data) => {
    set({ loading: true, error: null });
    try {
      const docRef = await addDoc(collection(db, COLLECTIONS.CLASS_EVALUATIONS), {
        ...data,
        createdAt: Timestamp.now(),
      });

      const newEval: ClassEvaluation = {
        ...data,
        id: docRef.id,
        createdAt: Timestamp.now(),
      };

      set((state) => ({
        classEvaluations: [newEval, ...state.classEvaluations],
        loading: false,
      }));
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Değerlendirme eklenemedi';
      set({ error: message, loading: false });
    }
  },
}));
