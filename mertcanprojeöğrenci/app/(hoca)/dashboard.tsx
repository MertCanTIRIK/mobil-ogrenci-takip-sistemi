import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { collection, getDocs, query, where, doc, getDoc } from 'firebase/firestore';
import { db } from '../../src/firebase/config';
import { useTheme } from '../../src/theme/ThemeContext';
import { useAuthStore } from '../../src/store/authStore';
import { COLLECTIONS, SEVIYELER } from '../../src/constants';
import { ReligiousExamResult, Class } from '../../src/types';
import { StatCard, Card, Loading, Header } from '../../src/components';
import { useDrawer } from '../../src/context/DrawerContext';

export default function HocaDashboard() {
  const { theme } = useTheme();
  const { colors } = theme;
  const user = useAuthStore((s) => s.user);
  const [studentCount, setStudentCount] = useState(0);
  const [classCount, setClassCount] = useState(0);
  const [recentResults, setRecentResults] = useState<ReligiousExamResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const { open: openDrawer } = useDrawer();
  const seviyeLabel = SEVIYELER.find((s) => s.value === user?.seviye)?.label || '';

  const fetchData = useCallback(async () => {
    if (!user) return;
    try {
      const classIds = user.classIds || (user.classId ? [user.classId] : []);
      setClassCount(classIds.length);

      let totalStudents = 0;
      for (const cid of classIds) {
        const snap = await getDocs(query(collection(db, COLLECTIONS.STUDENTS), where('classId', '==', cid)));
        totalStudents += snap.size;
      }
      setStudentCount(totalStudents);

      const resultsSnap = await getDocs(
        query(collection(db, COLLECTIONS.RELIGIOUS_EXAM_RESULTS), where('hocaId', '==', user.id))
      );

      const results = resultsSnap.docs
        .map((d) => ({ id: d.id, ...d.data() } as ReligiousExamResult))
        .sort((a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0))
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
      <Header
        title="Panel"
        subtitle={seviyeLabel ? `${user?.fullName} - ${seviyeLabel}` : user?.fullName}
        onMenu={openDrawer}
      />

      <View style={styles.statsRow}>
        <StatCard title="Öğrencilerim" value={studentCount} icon="👨‍🎓" color="#2563EB" />
        <StatCard title="Sınıflarım" value={classCount} icon="🕌" color="#16A34A" />
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Son Dini Ders Sonuçlarım</Text>
        {recentResults.length === 0 ? (
          <Card>
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              Henüz dini ders sonucu girmediniz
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
  statsRow: { flexDirection: 'row', paddingHorizontal: 12 },
  section: { padding: 16 },
  sectionTitle: { fontSize: 18, fontWeight: '700', marginBottom: 12 },
  emptyText: { textAlign: 'center', fontSize: 14 },
  examName: { fontSize: 15, fontWeight: '700', marginBottom: 6 },
  scoresRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 4 },
  score: { fontSize: 13 },
  totalScore: { fontSize: 15, fontWeight: '700', marginTop: 4 },
});
