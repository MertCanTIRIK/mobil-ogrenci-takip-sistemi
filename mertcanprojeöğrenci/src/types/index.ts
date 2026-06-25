import { Timestamp } from 'firebase/firestore';

export type UserRole = 'admin' | 'teacher' | 'parent' | 'student';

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

export interface ActivationCode {
  id: string;
  code: string;
  role: UserRole;
  schoolId: string;
  classId: string;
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
