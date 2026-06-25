import { Timestamp } from 'firebase/firestore';
import { ACTIVATION_PREFIXES } from '../constants';
import { UserRole } from '../types';

export const generateActivationCode = (role: Exclude<UserRole, 'admin'>): string => {
  const prefix = ACTIVATION_PREFIXES[role];
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `${prefix}-${code}`;
};

export const formatDate = (timestamp: Timestamp | undefined): string => {
  if (!timestamp) return '';
  const date = timestamp.toDate();
  return date.toLocaleDateString('tr-TR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
};

export const formatDateTime = (timestamp: Timestamp | undefined): string => {
  if (!timestamp) return '';
  const date = timestamp.toDate();
  return date.toLocaleDateString('tr-TR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const calculateTotalNet = (scores: {
  turkce: number;
  matematik: number;
  fen: number;
  sosyal: number;
  ingilizce: number;
}): number => {
  return scores.turkce + scores.matematik + scores.fen + scores.sosyal + scores.ingilizce;
};

export const getEvaluationColor = (score: number): string => {
  if (score >= 85) return '#16A34A';
  if (score >= 70) return '#2563EB';
  if (score >= 50) return '#F59E0B';
  return '#DC2626';
};

export const getInitials = (name: string): string => {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
};

export const truncateText = (text: string, maxLength: number): string => {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + '...';
};
