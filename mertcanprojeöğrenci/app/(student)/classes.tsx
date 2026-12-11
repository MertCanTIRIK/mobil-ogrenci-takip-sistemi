import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../../src/firebase/config';
import { useTheme } from '../../src/theme/ThemeContext';
import { useAuthStore } from '../../src/store/authStore';
import { COLLECTIONS } from '../../src/constants';
import { Class, School } from '../../src/types';
import { Card, Header, Loading, Badge, EmptyState } from '../../src/components';
import { useDrawer } from '../../src/context/DrawerContext';

export default function StudentClassesScreen() {
  const { theme } = useTheme();
  const { colors } = theme;
  const { open: openDrawer } = useDrawer();
  const user = useAuthStore((s) => s.user);
  const [classes, setClasses] = useState<(Class & { schoolName?: string })[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchClasses = async () => {
    if (!user) return;
    try {
      const classIds = user.classIds || (user.classId ? [user.classId] : []);
      const list: (Class & { schoolName?: string })[] = [];

      for (const cid of classIds) {
        const classDoc = await getDoc(doc(db, COLLECTIONS.CLASSES, cid));
        if (classDoc.exists()) {
          const classData = { id: classDoc.id, ...classDoc.data() } as Class;
          let schoolName = '';
          if (classData.schoolId) {
            const schoolDoc = await getDoc(doc(db, COLLECTIONS.SCHOOLS, classData.schoolId));
            if (schoolDoc.exists()) {
              schoolName = (schoolDoc.data() as School).name;
            }
          }
          list.push({ ...classData, schoolName });
        }
      }

      setClasses(list);
    } catch {
      // silent
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchClasses();
  }, [user]);

  if (loading) return <Loading message="Sınıflar yükleniyor..." />;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header title="Sınıflarım" subtitle={`${classes.length} sınıf`} onMenu={openDrawer} />

      <ScrollView
        style={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchClasses(); }} />}
      >
        {classes.length === 0 ? (
          <EmptyState icon="🏫" title="Sınıf Yok" description="Henüz bir sınıfa atanmamışsınız." />
        ) : (
          classes.map((cls) => (
            <Card key={cls.id} style={styles.classCard}>
              <View style={styles.row}>
                <View style={styles.info}>
                  <Text style={[styles.name, { color: colors.text }]}>{cls.name}</Text>
                  <Text style={[styles.detail, { color: colors.textSecondary }]}>{cls.grade}. Sınıf</Text>
                  {cls.schoolName && (
                    <Text style={[styles.detail, { color: colors.textSecondary }]}>🏠 {cls.schoolName}</Text>
                  )}
                </View>
                <Badge
                  label={cls.type === 'dini' ? '🕌 Dini' : '📚 Akademik'}
                  variant={cls.type === 'dini' ? 'warning' : 'info'}
                />
              </View>
            </Card>
          ))
        )}
        <View style={{ height: 20 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { flex: 1, padding: 16 },
  classCard: { marginBottom: 8 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  info: { flex: 1 },
  name: { fontSize: 17, fontWeight: '700' },
  detail: { fontSize: 13, marginTop: 3 },
});
