import { Timestamp } from 'firebase/firestore';

export type UserRole = 'admin' | 'teacher' | 'hoca' | 'parent' | 'student';

export type ClassType = 'school' | 'religious';

export interface School {
  id: string;
  name: string;
  createdAt: Timestamp;
}

export interface Class {
  id: string;
  schoolId: string;
  name: string;
  grade: string;
  type: ClassType;
  createdAt: Timestamp;
}

export interface User {
  id: string;
  schoolId: string;
  classId: string;
  role: UserRole;
  fullName: string;
  email: string;
  phone: string;
  profilePhoto: string;
  brans?: string;    // Öğretmen branşı (Matematik, Türkçe vb.)
  seviye?: string;   // Hoca seviyesi (1, 2, 3...)
  createdAt: Timestamp;
}

export interface Student {
  id: string;
  userId: string;
  schoolId: string;
  classId: string;
  parentId: string;
  createdAt: Timestamp;
}

export interface Parent {
  id: string;
  userId: string;
  schoolId: string;
  studentIds: string[];
  createdAt: Timestamp;
}

export interface Teacher {
  id: string;
  userId: string;
  schoolId: string;
  classIds: string[];
  createdAt: Timestamp;
}

// Okul sınav sonuçları (öğretmen girer)
export interface ExamResult {
  id: string;
  studentId: string;
  teacherId: string;
  examName: string;
  turkce: number;
  matematik: number;
  fen: number;
  sosyal: number;
  ingilizce: number;
  totalNet: number;
  createdAt: Timestamp;
}

// Dini ders sınav sonuçları (hoca girer)
export interface ReligiousExamResult {
  id: string;
  studentId: string;
  hocaId: string;
  examName: string;
  kuran: number;
  tecvid: number;
  diniBilgiler: number;
  arapca: number;
  siyer: number;
  totalScore: number;
  createdAt: Timestamp;
}

export interface StudentEvaluation {
  id: string;
  studentId: string;
  teacherId: string;
  score: number;
  level: string;
  comment: string;
  createdAt: Timestamp;
}

export interface ClassEvaluation {
  id: string;
  classId: string;
  teacherId: string;
  score: number;
  level: string;
  comment: string;
  createdAt: Timestamp;
}

// Yoklama
export type AttendanceStatus = 'present' | 'absent' | 'late' | 'excused';

export interface Attendance {
  id: string;
  classId: string;
  studentId: string;
  date: string; // YYYY-MM-DD
  status: AttendanceStatus;
  markedBy: string;
  createdAt: Timestamp;
}

export interface ActivationCode {
  id: string;
  code: string;
  role: UserRole;
  schoolId: string;
  classId: string;
  brans?: string;
  seviye?: string;
  used: boolean;
  expireDate: Timestamp;
  createdAt: Timestamp;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  body: string;
  read: boolean;
  createdAt: Timestamp;
}

export interface Evaluation extends StudentEvaluation {}
