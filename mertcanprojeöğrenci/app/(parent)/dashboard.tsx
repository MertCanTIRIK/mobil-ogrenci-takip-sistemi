import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { collection, getDocs, query, where, orderBy, limit } from 'firebase/firestore';
import { db } from '../../src/firebase/config';
import { useTheme } from '../../src/theme/ThemeContext';
import { useAuthStore } from '../../src/store/authStore';
import { COLLECTIONS } from '../../src/constants';
import { ExamResult, StudentEvaluation, Student } from '../../src/types';
import { StatCard, Card, Loading } from '../../src/components';
import { formatDate } from '../../src/utils/helpers';

export default function ParentDashboard() {
  const { theme } = useTheme();
  const { colors } = theme;
  const user = useAuthStore((s) => s.user);
  const [lastExam, setLastExam] = useState<ExamResult | null>(null);
  const [avgNet, setAvgNet] = useState(0);
  const [lastEval, setLastEval] = useState<StudentEvaluation | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = useCallback(async () => {
    if (!user) return;
    try {
      const studentsSnap = await getDocs(
        query(collection(db, COLLECTIONS.STUDENTS), where('parentId', '==', user.id))
      );
      if (studentsSnap.empty) {
        setLoading(false);
        return;
      }

      const studentId = studentsSnap.docs[0].id;

      const [examsSnap, evalsSnap] = await Promise.all([
        getDocs(
          query(
            collection(db, COLLECTIONS.EXAM_RESULTS),
            where('studentId', '==', studentId),
            orderBy('createdAt', 'desc'),
            limit(10)
          )
        ),
        getDocs(
          query(
            collection(db, COLLECTIONS.STUDENT_EVALUATIONS),
            where('studentId', '==', studentId),
            orderBy('createdAt', 'desc'),
            limit(1)
          )
        ),
      ]);

      const exams = examsSnap.docs.map((d) => ({ id: d.id, ...d.data() } as ExamResult));
      if (exams.length > 0) {
        setLastExam(exams[0]);
        setAvgNet(Math.round(exams.reduce((a, e) => a + e.totalNet, 0) / exams.length));
      }

      if (!evalsSnap.empty) {
        setLastEval({ id: evalsSnap.docs[0].id, ...evalsSnap.docs[0].data() } as StudentEvaluation);
      }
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
        <StatCard
          title="Son Deneme"
          value={lastExam?.totalNet ?? '-'}
          icon="📝"
          color="#2563EB"
          subtitle={lastExam?.examName}
        />
        <StatCard title="Ortalama" value={avgNet || '-'} icon="📊" color="#16A34A" subtitle="Net" />
      </View>

      {lastEval && (
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Son Öğretmen Yorumu</Text>
          <Card>
            <View style={styles.evalRow}>
              <Text style={[styles.evalScore, { color: colors.secondary }]}>
                Puan: {lastEval.score}
              </Text>
              <Text style={[styles.evalDate, { color: colors.textSecondary }]}>
                {formatDate(lastEval.createdAt)}
              </Text>
            </View>
            <Text style={[styles.evalComment, { color: colors.text }]}>{lastEval.comment}</Text>
          </Card>
        </View>
      )}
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
  evalRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  evalScore: { fontSize: 15, fontWeight: '700' },
  evalDate: { fontSize: 12 },
  evalComment: { fontSize: 14, lineHeight: 20 },
});
