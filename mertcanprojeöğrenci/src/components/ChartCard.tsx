import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { Card } from './Card';

interface ChartCardProps {
  title: string;
  children: React.ReactNode;
  subtitle?: string;
}

export const ChartCard: React.FC<ChartCardProps> = ({ title, children, subtitle }) => {
  const { theme } = useTheme();
  const { colors } = theme;

  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
        {subtitle && (
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>{subtitle}</Text>
        )}
      </View>
      <View style={styles.chartContainer}>{children}</View>
    </Card>
  );
};

const styles = StyleSheet.create({
  card: {
    padding: 16,
  },
  header: {
    marginBottom: 16,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
  },
  subtitle: {
    fontSize: 12,
    marginTop: 4,
  },
  chartContainer: {
    alignItems: 'center',
  },
});
