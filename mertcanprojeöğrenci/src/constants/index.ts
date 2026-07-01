export const COLLECTIONS = {
  SCHOOLS: 'schools',
  CLASSES: 'classes',
  USERS: 'users',
  STUDENTS: 'students',
  TEACHERS: 'teachers',
  PARENTS: 'parents',
  EXAM_RESULTS: 'examResults',
  RELIGIOUS_EXAM_RESULTS: 'religiousExamResults',
  STUDENT_EVALUATIONS: 'studentEvaluations',
  CLASS_EVALUATIONS: 'classEvaluations',
  ACTIVATION_CODES: 'activationCodes',
  ATTENDANCE: 'attendance',
  NOTIFICATIONS: 'notifications',
} as const;

export const ROLES = {
  ADMIN: 'admin',
  TEACHER: 'teacher',
  HOCA: 'hoca',
  PARENT: 'parent',
  STUDENT: 'student',
} as const;

export const ACTIVATION_PREFIXES = {
  student: 'STU',
  parent: 'PAR',
  teacher: 'TCH',
  hoca: 'HCA',
} as const;

export const CLASS_TYPES = [
  { value: 'school', label: 'Okul Sınıfı', icon: '📚' },
  { value: 'religious', label: 'Dini Ders Sınıfı', icon: '🕌' },
] as const;

export const EXAM_SUBJECTS = [
  { key: 'turkce', label: 'Türkçe' },
  { key: 'matematik', label: 'Matematik' },
  { key: 'fen', label: 'Fen Bilimleri' },
  { key: 'sosyal', label: 'Sosyal Bilgiler' },
  { key: 'ingilizce', label: 'İngilizce' },
] as const;

export const RELIGIOUS_SUBJECTS = [
  { key: 'kuran', label: "Kur'an-ı Kerim" },
  { key: 'tecvid', label: 'Tecvid' },
  { key: 'diniBilgiler', label: 'Dini Bilgiler' },
  { key: 'arapca', label: 'Arapça' },
  { key: 'siyer', label: 'Siyer' },
] as const;

export const EVALUATION_LEVELS = [
  { value: 'excellent', label: 'Mükemmel' },
  { value: 'good', label: 'İyi' },
  { value: 'average', label: 'Orta' },
  { value: 'below_average', label: 'Ortanın Altı' },
  { value: 'poor', label: 'Zayıf' },
] as const;

export const ATTENDANCE_STATUSES = [
  { value: 'present', label: 'Var', color: '#16A34A' },
  { value: 'absent', label: 'Yok', color: '#DC2626' },
  { value: 'late', label: 'Geç', color: '#F59E0B' },
  { value: 'excused', label: 'İzinli', color: '#3B82F6' },
] as const;
