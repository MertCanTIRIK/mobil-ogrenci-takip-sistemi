import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { collection, getDocs, query, where, doc, getDoc } from 'firebase/firestore';
import { db } from '../../src/firebase/config';
import { useTheme } from '../../src/theme/ThemeContext';
import { useAuthStore } from '../../src/store/authStore';
import { COLLECTIONS, SEVIYELER } from '../../src/constants';
import { ReligiousExamResult, Class } from '../../src/types';
import { StatCard, Card, Loading, Badge } from '../../src/components';

export default function HocaDashboard() {
  const { theme } = useTheme();
  const { colors } = theme;
  const user = useAuthStore((s) => s.user);
  const [studentCount, setStudentCount] = useState(0);
  const [className, setClassName] = useState('');
  const [recentResults, setRecentResults] = useState<ReligiousExamResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const seviyeLabel = SEVIYELER.find((s) => s.value === user?.seviye)?.label || '';

  const fetchData = useCallback(async () => {
    if (!user) return;
    try {
      // Kendi sınıfının bilgilerini getir
      const classPromise = user.classId
        ? getDoc(doc(db, COLLECTIONS.CLASSES, user.classId))
        : null;

      // Kendi sınıfındaki öğrencileri getir
      const studentsPromise = user.classId
        ? getDocs(query(collection(db, COLLECTIONS.STUDENTS), where('classId', '==', user.classId)))
        : null;

      // Kendi girdiği dini ders sonuçlarını getir
      const resultsPromise = getDocs(
        query(collection(db, COLLECTIONS.RELIGIOUS_EXAM_RESULTS), where('hocaId', '==', user.id))
      );

      const [classDoc, studentsSnap, resultsSnap] = await Promise.all([
        classPromise,
        studentsPromise,
        resultsPromise,
      ]);

      if (classDoc?.exists()) {
        const classData = classDoc.data() as Class;
        setClassName(classData.name);
      }

      setStudentCount(studentsSnap?.size ?? 0);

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
        <View style={styles.badgeRow}>
          {seviyeLabel ? <Badge label={`🕌 ${seviyeLabel}`} variant="warning" /> : null}
          {className ? <Badge label={`📚 ${className}`} variant="info" /> : null}
        </View>
      </View>

      <View style={styles.statsRow}>
        <StatCard title="Öğrencim" value={studentCount} icon="👨‍🎓" color="#2563EB" />
        <StatCard title="Sınıfım" value={className ? 1 : 0} icon="🕌" color="#16A34A" />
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
  header: { padding: 20, paddingBottom: 8 },
  greeting: { fontSize: 14 },
  name: { fontSize: 24, fontWeight: '800', marginTop: 4 },
  badgeRow: { flexDirection: 'row', gap: 8, marginTop: 8 },
  statsRow: { flexDirection: 'row', paddingHorizontal: 12 },
  section: { padding: 16 },
  sectionTitle: { fontSize: 18, fontWeight: '700', marginBottom: 12 },
  emptyText: { textAlign: 'center', fontSize: 14 },
  examName: { fontSize: 15, fontWeight: '700', marginBottom: 6 },
  scoresRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 4 },
  score: { fontSize: 13 },
  totalScore: { fontSize: 15, fontWeight: '700', marginTop: 4 },
});
