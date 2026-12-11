import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../theme/ThemeContext';

interface BadgeProps {
  label: string;
  variant?: 'primary' | 'success' | 'warning' | 'error' | 'info';
}

export const Badge: React.FC<BadgeProps> = ({ label, variant = 'primary' }) => {
  const { theme } = useTheme();

  const getColor = () => {
    switch (variant) {
      case 'success':
        return { bg: '#DCFCE7', text: '#16A34A' };
      case 'warning':
        return { bg: '#FEF3C7', text: '#D97706' };
      case 'error':
        return { bg: '#FEE2E2', text: '#DC2626' };
      case 'info':
        return { bg: '#DBEAFE', text: '#2563EB' };
      default:
        return { bg: '#E0E7FF', text: '#4F46E5' };
    }
  };

  const colorSet = getColor();

  return (
    <View style={[styles.badge, { backgroundColor: colorSet.bg }]}>
      <Text style={[styles.text, { color: colorSet.text }]}>{label}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    alignSelf: 'flex-start',
  },
  text: {
    fontSize: 12,
    fontWeight: '600',
  },
});
