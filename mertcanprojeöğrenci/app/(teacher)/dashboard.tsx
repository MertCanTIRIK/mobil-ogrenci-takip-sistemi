import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../../src/firebase/config';
import { useTheme } from '../../src/theme/ThemeContext';
import { useAuthStore } from '../../src/store/authStore';
import { COLLECTIONS } from '../../src/constants';
import { StudentEvaluation } from '../../src/types';
import { StatCard, Card, Loading } from '../../src/components';
import { formatDate } from '../../src/utils/helpers';

export default function TeacherDashboard() {
  const { theme } = useTheme();
  const { colors } = theme;
  const user = useAuthStore((s) => s.user);
  const [studentCount, setStudentCount] = useState(0);
  const [classCount, setClassCount] = useState(0);
  const [recentEvals, setRecentEvals] = useState<StudentEvaluation[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = useCallback(async () => {
    if (!user) return;
    try {
      const [studentsSnap, classesSnap, evalsSnap] = await Promise.all([
        getDocs(query(collection(db, COLLECTIONS.STUDENTS), where('schoolId', '==', user.schoolId))),
        getDocs(query(collection(db, COLLECTIONS.CLASSES), where('schoolId', '==', user.schoolId))),
        getDocs(
          query(
            collection(db, COLLECTIONS.STUDENT_EVALUATIONS),
            where('teacherId', '==', user.id)
          )
        ),
      ]);
      setStudentCount(studentsSnap.size);
      setClassCount(classesSnap.size);
      const allEvals = evalsSnap.docs
        .map((d) => ({ id: d.id, ...d.data() } as StudentEvaluation))
        .sort((a, b) => {
          const aTime = a.createdAt?.toMillis?.() ?? 0;
          const bTime = b.createdAt?.toMillis?.() ?? 0;
          return bTime - aTime;
        })
        .slice(0, 5);
      setRecentEvals(allEvals);
    } catch {
      // silent
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  if (loading) return <Loading message="Yükleniyor..." />;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchData(); }} />}
    >
      <View style={styles.header}>
        <Text style={[styles.greeting, { color: colors.textSecondary }]}>Merhaba</Text>
        <Text style={[styles.name, { color: colors.text }]}>{user?.fullName}</Text>
      </View>

      <View style={styles.statsRow}>
        <StatCard title="Öğrenci" value={studentCount} icon="👨‍🎓" color="#2563EB" />
        <StatCard title="Sınıf" value={classCount} icon="📚" color="#16A34A" />
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Son Değerlendirmeler</Text>
        {recentEvals.length === 0 ? (
          <Card>
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              Henüz değerlendirme yapılmamış
            </Text>
          </Card>
        ) : (
          recentEvals.map((ev) => (
            <Card key={ev.id}>
              <View style={styles.evalRow}>
                <View style={styles.evalInfo}>
                  <Text style={[styles.evalScore, { color: colors.text }]}>
                    Puan: {ev.score}
                  </Text>
                  <Text style={[styles.evalComment, { color: colors.textSecondary }]} numberOfLines={2}>
                    {ev.comment}
                  </Text>
                </View>
                <Text style={[styles.evalDate, { color: colors.textSecondary }]}>
                  {formatDate(ev.createdAt)}
                </Text>
              </View>
            </Card>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { padding: 20, paddingBottom: 8 },
  greeting: { fontSize: 14 },
  name: { fontSize: 24, fontWeight: '800', marginTop: 4 },
  statsRow: { flexDirection: 'row', paddingHorizontal: 12 },
  section: { padding: 16 },
  sectionTitle: { fontSize: 18, fontWeight: '700', marginBottom: 12 },
  emptyText: { textAlign: 'center', fontSize: 14 },
  evalRow: { flexDirection: 'row', justifyContent: 'space-between' },
  evalInfo: { flex: 1 },
  evalScore: { fontSize: 15, fontWeight: '600' },
  evalComment: { fontSize: 13, marginTop: 4 },
  evalDate: { fontSize: 11 },
});
