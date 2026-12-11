import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../../src/firebase/config';
import { useTheme } from '../../src/theme/ThemeContext';
import { useAuthStore } from '../../src/store/authStore';
import { COLLECTIONS, BRANSLAR } from '../../src/constants';
import { StudentEvaluation, ExamResult } from '../../src/types';
import { StatCard, Card, Loading, Badge, Header } from '../../src/components';
import { useDrawer } from '../../src/context/DrawerContext';
import { formatDate } from '../../src/utils/helpers';

export default function TeacherDashboard() {
  const { theme } = useTheme();
  const { colors } = theme;
  const user = useAuthStore((s) => s.user);
  const [examCount, setExamCount] = useState(0);
  const [evalCount, setEvalCount] = useState(0);
  const [recentEvals, setRecentEvals] = useState<StudentEvaluation[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const { open: openDrawer } = useDrawer();
  const bransLabel = BRANSLAR.find((b) => b.value === user?.brans)?.label || '';

  const fetchData = useCallback(async () => {
    if (!user) return;
    try {
      // Sadece kendi girdiği sınav sonuçlarını ve değerlendirmelerini getir
      const [examsSnap, evalsSnap] = await Promise.all([
        getDocs(query(collection(db, COLLECTIONS.EXAM_RESULTS), where('teacherId', '==', user.id))),
        getDocs(
          query(
            collection(db, COLLECTIONS.STUDENT_EVALUATIONS),
            where('teacherId', '==', user.id)
          )
        ),
      ]);
      setExamCount(examsSnap.size);
      setEvalCount(evalsSnap.size);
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
      <Header
        title="Panel"
        subtitle={bransLabel ? `${user?.fullName} • ${bransLabel}` : user?.fullName}
        onMenu={openDrawer}
      />

      <View style={styles.statsRow}>
        <StatCard title="Sınav Girişi" value={examCount} icon="📝" color="#2563EB" />
        <StatCard title="Değerlendirme" value={evalCount} icon="⭐" color="#16A34A" />
      </View>
      <View style={styles.statsRow}>
        <StatCard title="Sınıflarım" value={user?.classIds?.length || 1} icon="🏫" color="#8B5CF6" />
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Son Değerlendirmelerim</Text>
        {recentEvals.length === 0 ? (
          <Card>
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              Henüz değerlendirme yapmadınız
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
  bransRow: { marginTop: 8, flexDirection: 'row' },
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
