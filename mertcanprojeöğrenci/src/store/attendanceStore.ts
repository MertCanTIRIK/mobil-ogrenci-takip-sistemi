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
  fetchAttendance: (classId: string, date: string) => Promise<void>;
  saveAttendance: (
    classId: string,
    date: string,
    studentId: string,
    status: AttendanceStatus,
    markedBy: string
  ) => Promise<void>;
}

export const useAttendanceStore = create<AttendanceState>((set) => ({
  records: [],
  loading: false,
  error: null,

  fetchAttendance: async (classId, date) => {
    set({ loading: true, error: null });
    try {
      const q = query(
        collection(db, COLLECTIONS.ATTENDANCE),
        where('classId', '==', classId),
        where('date', '==', date)
      );
      const snapshot = await getDocs(q);
      const records = snapshot.docs.map((d) => ({ id: d.id, ...d.data() } as Attendance));
      set({ records, loading: false });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Yoklama yüklenemedi';
      set({ error: message, loading: false });
    }
  },

  saveAttendance: async (classId, date, studentId, status, markedBy) => {
    set({ loading: true, error: null });
    try {
      const docId = `${classId}_${studentId}_${date}`;
      await setDoc(doc(db, COLLECTIONS.ATTENDANCE, docId), {
        classId,
        studentId,
        date,
        status,
        markedBy,
        createdAt: Timestamp.now(),
      });

      set((state) => {
        const existing = state.records.findIndex(
          (r) => r.studentId === studentId && r.date === date
        );
        const newRecord: Attendance = {
          id: docId,
          classId,
          studentId,
          date,
          status,
          markedBy,
          createdAt: Timestamp.now(),
        };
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
