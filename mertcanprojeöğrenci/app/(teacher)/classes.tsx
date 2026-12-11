import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList } from 'react-native';
import { useTheme } from '../../src/theme/ThemeContext';
import { useAuthStore } from '../../src/store/authStore';
import { useClassStore } from '../../src/store/classStore';
import { Card, Header, EmptyState, Loading } from '../../src/components';

export default function TeacherClassesScreen() {
  const { theme } = useTheme();
  const { colors } = theme;
  const user = useAuthStore((s) => s.user);
  const { classes, loading, fetchClasses } = useClassStore();

  useEffect(() => {
    if (user?.schoolId) fetchClasses(user.schoolId);
  }, [user]);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header title="Sınıflarım" subtitle={`${classes.length} sınıf`} />
      <View style={styles.content}>
        {loading ? (
          <Loading />
        ) : classes.length === 0 ? (
          <EmptyState icon="📚" title="Sınıf Yok" description="Bağlı olduğunuz sınıf bulunmuyor." />
        ) : (
          <FlatList
            data={classes}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <Card>
                <Text style={[styles.name, { color: colors.text }]}>{item.name}</Text>
                <Text style={[styles.grade, { color: colors.textSecondary }]}>{item.grade}. Sınıf</Text>
              </Card>
            )}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { flex: 1, padding: 16 },
  name: { fontSize: 16, fontWeight: '600' },
  grade: { fontSize: 13, marginTop: 4 },
});
