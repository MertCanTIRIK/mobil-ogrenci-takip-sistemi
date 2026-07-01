import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../../src/firebase/config';
import { useTheme } from '../../src/theme/ThemeContext';
import { useAuthStore } from '../../src/store/authStore';
import { COLLECTIONS } from '../../src/constants';
import { ReligiousExamResult } from '../../src/types';
import { StatCard, Card, Loading } from '../../src/components';

export default function HocaDashboard() {
  const { theme } = useTheme();
  const { colors } = theme;
  const user = useAuthStore((s) => s.user);
  const [studentCount, setStudentCount] = useState(0);
  const [classCount, setClassCount] = useState(0);
  const [recentResults, setRecentResults] = useState<ReligiousExamResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = useCallback(async () => {
    if (!user) return;
    try {
      const [studentsSnap, classesSnap, resultsSnap] = await Promise.all([
        getDocs(query(collection(db, COLLECTIONS.STUDENTS), where('schoolId', '==', user.schoolId))),
        getDocs(query(collection(db, COLLECTIONS.CLASSES), where('schoolId', '==', user.schoolId))),
        getDocs(query(collection(db, COLLECTIONS.RELIGIOUS_EXAM_RESULTS), where('hocaId', '==', user.id))),
      ]);
      setStudentCount(studentsSnap.size);
      setClassCount(classesSnap.size);
      const results = resultsSnap.docs
        .map((d) => ({ id: d.id, ...d.data() } as ReligiousExamResult))
        .sort((a, b) => {
          const aTime = a.createdAt?.toMillis?.() ?? 0;
          const bTime = b.createdAt?.toMillis?.() ?? 0;
          return bTime - aTime;
        })
        .slice(0, 5);
      setRecentResults(results);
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
        <StatCard title="Sınıf" value={classCount} icon="🕌" color="#16A34A" />
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Son Dini Ders Sonuçları</Text>
        {recentResults.length === 0 ? (
          <Card>
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              Henüz dini ders sonucu girilmemiş
            </Text>
          </Card>
        ) : (
          recentResults.map((r) => (
            <Card key={r.id}>
              <Text style={[styles.examName, { color: colors.text }]}>{r.examName}</Text>
              <View style={styles.scoresRow}>
                <Text style={[styles.score, { color: colors.textSecondary }]}>Kuran: {r.kuran}</Text>
                <Text style={[styles.score, { color: colors.textSecondary }]}>Tecvid: {r.tecvid}</Text>
                <Text style={[styles.score, { color: colors.textSecondary }]}>Dini B.: {r.diniBilgiler}</Text>
              </View>
              <Text style={[styles.totalScore, { color: colors.secondary }]}>
                Toplam: {r.totalScore}
              </Text>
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
  examName: { fontSize: 15, fontWeight: '700', marginBottom: 6 },
  scoresRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 4 },
  score: { fontSize: 13 },
  totalScore: { fontSize: 15, fontWeight: '700', marginTop: 4 },
});
