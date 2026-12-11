import { create } from 'zustand';
import {
  collection,
  getDocs,
  query,
  where,
  doc,
  setDoc,
  deleteDoc,
  Timestamp,
  QueryConstraint,
} from 'firebase/firestore';
import { db } from '../firebase/config';
import { NewStudentEvaluation, NewClassEvaluation } from '../types';

interface EvalState {
  studentEvals: NewStudentEvaluation[];
  classEvals: NewClassEvaluation[];
  loading: boolean;

  fetchStudentEvals: (filters?: { studentId?: string; classId?: string; schoolId?: string; evaluatorId?: string }) => Promise<void>;
  fetchClassEvals: (filters?: { classId?: string; schoolId?: string; evaluatorId?: string }) => Promise<void>;

  saveStudentEval: (data: Omit<NewStudentEvaluation, 'id' | 'createdAt'>) => Promise<void>;
  saveClassEval: (data: Omit<NewClassEvaluation, 'id' | 'createdAt'>) => Promise<void>;

  deleteStudentEval: (id: string) => Promise<void>;
  deleteClassEval: (id: string) => Promise<void>;
}

export const useNewEvaluationStore = create<EvalState>((set) => ({
  studentEvals: [],
  classEvals: [],
  loading: false,

  fetchStudentEvals: async (filters) => {
    set({ loading: true });
    try {
      const constraints: QueryConstraint[] = [];
      if (filters?.studentId) constraints.push(where('studentId', '==', filters.studentId));
      if (filters?.classId) constraints.push(where('classId', '==', filters.classId));
      if (filters?.schoolId) constraints.push(where('schoolId', '==', filters.schoolId));
      if (filters?.evaluatorId) constraints.push(where('evaluatorId', '==', filters.evaluatorId));

      const q = query(collection(db, 'studentEvaluations2'), ...constraints);
      const snap = await getDocs(q);
      const evals = snap.docs
        .map((d) => ({ id: d.id, ...d.data() } as NewStudentEvaluation))
        .sort((a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0));
      set({ studentEvals: evals, loading: false });
    } catch {
      set({ loading: false });
    }
  },

  fetchClassEvals: async (filters) => {
    set({ loading: true });
    try {
      const constraints: QueryConstraint[] = [];
      if (filters?.classId) constraints.push(where('classId', '==', filters.classId));
      if (filters?.schoolId) constraints.push(where('schoolId', '==', filters.schoolId));
      if (filters?.evaluatorId) constraints.push(where('evaluatorId', '==', filters.evaluatorId));

      const q = query(collection(db, 'classEvaluations2'), ...constraints);
      const snap = await getDocs(q);
      const evals = snap.docs
        .map((d) => ({ id: d.id, ...d.data() } as NewClassEvaluation))
        .sort((a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0));
      set({ classEvals: evals, loading: false });
    } catch {
      set({ loading: false });
    }
  },

  saveStudentEval: async (data) => {
    const id = `${data.studentId}_${data.evaluatorId}_${Date.now()}`;
    const evalDoc: NewStudentEvaluation = { ...data, id, createdAt: Timestamp.now() };
    await setDoc(doc(db, 'studentEvaluations2', id), evalDoc);
    set((s) => ({ studentEvals: [evalDoc, ...s.studentEvals] }));
  },

  saveClassEval: async (data) => {
    const id = `${data.classId}_${data.evaluatorId}_${Date.now()}`;
    const evalDoc: NewClassEvaluation = { ...data, id, createdAt: Timestamp.now() };
    await setDoc(doc(db, 'classEvaluations2', id), evalDoc);
    set((s) => ({ classEvals: [evalDoc, ...s.classEvals] }));
  },

  deleteStudentEval: async (id) => {
    await deleteDoc(doc(db, 'studentEvaluations2', id));
    set((s) => ({ studentEvals: s.studentEvals.filter((e) => e.id !== id) }));
  },

  deleteClassEval: async (id) => {
    await deleteDoc(doc(db, 'classEvaluations2', id));
    set((s) => ({ classEvals: s.classEvals.filter((e) => e.id !== id) }));
  },
}));
