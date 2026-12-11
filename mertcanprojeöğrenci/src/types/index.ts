import { Timestamp } from 'firebase/firestore';

export type UserRole = 'admin' | 'manager' | 'teacher' | 'hoca' | 'parent' | 'student';

export type ClassType = 'akademik' | 'dini';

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
  role: UserRole;
  fullName: string;
  email: string;
  phone: string;
  tc: string;
  contactEmail?: string;
  yas?: number;
  address?: string;
  profilePhoto: string;
  classId?: string;
  classIds?: string[];
  schoolId?: string;
  schoolIds?: string[];
  brans?: string;
  seviye?: string;
  parentId?: string;
  studentCode?: string;
  createdAt: Timestamp;
}

export interface Student {
  id: string;
  userId: string;
  schoolId: string;
  classId: string;
  classIds?: string[];
  parentId: string;
  createdAt: Timestamp;
}

export interface Parent {
  id: string;
  userId: string;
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

export type AttendanceStatus = 'present' | 'absent' | 'excused' | 'yemekci';

export interface Attendance {
  id: string;
  schoolId: string;
  studentId: string;
  date: string;
  status: AttendanceStatus;
  markedBy: string;
  yoklamaType: string;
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

export interface NewStudentEvaluation {
  id: string;
  studentId: string;
  evaluatorId: string;
  evaluatorRole: 'teacher' | 'hoca';
  classId: string;
  classType: ClassType;
  schoolId: string;
  score: number;
  comment: string;
  createdAt: Timestamp;
}

export interface NewClassEvaluation {
  id: string;
  classId: string;
  classType: ClassType;
  evaluatorId: string;
  evaluatorRole: 'teacher' | 'hoca';
  schoolId: string;
  score: number;
  comment: string;
  createdAt: Timestamp;
}
