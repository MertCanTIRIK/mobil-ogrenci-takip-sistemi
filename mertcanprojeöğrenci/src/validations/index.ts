import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email('Geçerli bir e-posta adresi giriniz'),
  password: z.string().min(6, 'Şifre en az 6 karakter olmalıdır'),
});

export const registerSchema = z.object({
  fullName: z.string().min(2, 'Ad soyad en az 2 karakter olmalıdır'),
  email: z.string().email('Geçerli bir e-posta adresi giriniz'),
  phone: z.string().min(10, 'Geçerli bir telefon numarası giriniz'),
  password: z.string().min(6, 'Şifre en az 6 karakter olmalıdır'),
  confirmPassword: z.string().min(6, 'Şifre tekrarı en az 6 karakter olmalıdır'),
  activationCode: z.string().min(10, 'Geçerli bir aktivasyon kodu giriniz'),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Şifreler eşleşmiyor',
  path: ['confirmPassword'],
});

export const schoolSchema = z.object({
  name: z.string().min(2, 'Kurum adı en az 2 karakter olmalıdır'),
});

export const classSchema = z.object({
  name: z.string().min(1, 'Sınıf adı giriniz'),
  grade: z.string().min(1, 'Sınıf seviyesi giriniz'),
  schoolId: z.string().min(1, 'Kurum seçiniz'),
});

export const examResultSchema = z.object({
  examName: z.string().min(1, 'Sınav adı giriniz'),
  turkce: z.number().min(0).max(40),
  matematik: z.number().min(0).max(40),
  fen: z.number().min(0).max(20),
  sosyal: z.number().min(0).max(20),
  ingilizce: z.number().min(0).max(20),
});

export const evaluationSchema = z.object({
  score: z.number().min(0).max(100),
  level: z.string().min(1, 'Seviye seçiniz'),
  comment: z.string().min(1, 'Yorum giriniz'),
});

export const activationCodeSchema = z.object({
  role: z.enum(['student', 'parent', 'teacher']),
  schoolId: z.string().min(1, 'Kurum seçiniz'),
  classId: z.string().min(1, 'Sınıf seçiniz'),
  expireDays: z.number().min(1).max(365),
});

export const profileSchema = z.object({
  fullName: z.string().min(2, 'Ad soyad en az 2 karakter olmalıdır'),
  phone: z.string().min(10, 'Geçerli bir telefon numarası giriniz'),
});

export type LoginFormData = z.infer<typeof loginSchema>;
export type RegisterFormData = z.infer<typeof registerSchema>;
export type SchoolFormData = z.infer<typeof schoolSchema>;
export type ClassFormData = z.infer<typeof classSchema>;
export type ExamResultFormData = z.infer<typeof examResultSchema>;
export type EvaluationFormData = z.infer<typeof evaluationSchema>;
export type ActivationCodeFormData = z.infer<typeof activationCodeSchema>;
export type ProfileFormData = z.infer<typeof profileSchema>;
