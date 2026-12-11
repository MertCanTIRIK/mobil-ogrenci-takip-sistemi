import { create } from 'zustand';
import {
  collection,
  getDocs,
  query,
  where,
  doc,
  setDoc,
  Timestamp,
} from 'firebase/firestore';
import { db } from '../firebase/config';
import { Attendance, AttendanceStatus } from '../types';
import { COLLECTIONS } from '../constants';

interface AttendanceState {
  records: Attendance[];
  loading: boolean;
  error: string | null;
  fetchAttendance: (schoolId: string, date: string, yoklamaType: string) => Promise<void>;
  saveAttendance: (
    schoolId: string,
    date: string,
    studentId: string,
    status: AttendanceStatus,
    markedBy: string,
    yoklamaType: string
  ) => Promise<void>;
}

export const useAttendanceStore = create<AttendanceState>((set) => ({
  records: [],
  loading: false,
  error: null,

  fetchAttendance: async (schoolId, date, yoklamaType) => {
    set({ loading: true, error: null });
    try {
      const q = query(
        collection(db, COLLECTIONS.ATTENDANCE),
        where('schoolId', '==', schoolId),
        where('date', '==', date),
        where('yoklamaType', '==', yoklamaType)
      );
      const snapshot = await getDocs(q);
      const records = snapshot.docs.map((d) => ({ id: d.id, ...d.data() } as Attendance));
      set({ records, loading: false });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Yoklama yüklenemedi';
      set({ error: message, loading: false });
    }
  },

  saveAttendance: async (schoolId, date, studentId, status, markedBy, yoklamaType) => {
    set({ loading: true, error: null });
    try {
      const docId = `${schoolId}_${studentId}_${date}_${yoklamaType}`;

      const data = {
        schoolId,
        studentId,
        date,
        status,
        markedBy,
        yoklamaType,
        createdAt: Timestamp.now(),
      };

      await setDoc(doc(db, COLLECTIONS.ATTENDANCE, docId), data);

      set((state) => {
        const existing = state.records.findIndex(
          (r) => r.studentId === studentId && r.yoklamaType === yoklamaType
        );
        const newRecord: Attendance = { id: docId, ...data };
        if (existing >= 0) {
          const updated = [...state.records];
          updated[existing] = newRecord;
          return { records: updated, loading: false };
        }
        return { records: [...state.records, newRecord], loading: false };
      });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Yoklama kaydedilemedi';
      set({ error: message, loading: false });
    }
  },
}));
