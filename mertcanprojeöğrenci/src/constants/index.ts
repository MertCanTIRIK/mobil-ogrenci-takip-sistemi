export const COLLECTIONS = {
  SCHOOLS: 'schools',
  CLASSES: 'classes',
  USERS: 'users',
  STUDENTS: 'students',
  EXAM_RESULTS: 'examResults',
  STUDENT_EVALUATIONS: 'studentEvaluations',
  CLASS_EVALUATIONS: 'classEvaluations',
  ACTIVATION_CODES: 'activationCodes',
  NOTIFICATIONS: 'notifications',
} as const;

export const ROLES = {
  ADMIN: 'admin',
  TEACHER: 'teacher',
  PARENT: 'parent',
  STUDENT: 'student',
} as const;

export const ACTIVATION_PREFIXES = {
  student: 'STU',
  parent: 'PAR',
  teacher: 'TCH',
} as const;

export const EXAM_SUBJECTS = [
  { key: 'turkce', label: 'Türkçe' },
  { key: 'matematik', label: 'Matematik' },
  { key: 'fen', label: 'Fen Bilimleri' },
  { key: 'sosyal', label: 'Sosyal Bilgiler' },
  { key: 'ingilizce', label: 'İngilizce' },
] as const;

export const EVALUATION_LEVELS = [
  { value: 'excellent', label: 'Mükemmel' },
  { value: 'good', label: 'İyi' },
  { value: 'average', label: 'Orta' },
  { value: 'below_average', label: 'Ortanın Altı' },
  { value: 'poor', label: 'Zayıf' },
] as const;
