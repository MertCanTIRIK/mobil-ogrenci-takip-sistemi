import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../../src/firebase/config';
import { useTheme } from '../../src/theme/ThemeContext';
import { useAuthStore } from '../../src/store/authStore';
import { COLLECTIONS } from '../../src/constants';
import { ExamResult, ReligiousExamResult, StudentEvaluation } from '../../src/types';
import { StatCard, Card, Loading, Header } from '../../src/components';
import { formatDate } from '../../src/utils/helpers';
import { useDrawer } from '../../src/context/DrawerContext';

export default function ParentDashboard() {
  const { theme } = useTheme();
  const { colors } = theme;
  const { open: openDrawer } = useDrawer();
  const user = useAuthStore((s) => s.user);
  const [studentName, setStudentName] = useState('');
  const [lastExam, setLastExam] = useState<ExamResult | null>(null);
  const [avgNet, setAvgNet] = useState(0);
  const [lastReligious, setLastReligious] = useState<ReligiousExamResult | null>(null);
  const [lastEval, setLastEval] = useState<StudentEvaluation | null>(null);
  const [absentCount, setAbsentCount] = useState(0);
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

      const studentUserSnap = await getDocs(
        query(collection(db, COLLECTIONS.USERS), where('__name__', '==', studentId))
      );
      if (!studentUserSnap.empty) {
        setStudentName(studentUserSnap.docs[0].data().fullName || '');
      }

      const [examsSnap, religiousSnap, evalsSnap, attendanceSnap] = await Promise.all([
        getDocs(query(collection(db, COLLECTIONS.EXAM_RESULTS), where('studentId', '==', studentId))),
        getDocs(query(collection(db, COLLECTIONS.RELIGIOUS_EXAM_RESULTS), where('studentId', '==', studentId))),
        getDocs(query(collection(db, COLLECTIONS.STUDENT_EVALUATIONS), where('studentId', '==', studentId))),
        getDocs(query(collection(db, COLLECTIONS.ATTENDANCE), where('studentId', '==', studentId), where('status', '==', 'absent'))),
      ]);

      const exams = examsSnap.docs
        .map((d) => ({ id: d.id, ...d.data() } as ExamResult))
        .sort((a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0))
        .slice(0, 10);
      if (exams.length > 0) {
        setLastExam(exams[0]);
        setAvgNet(Math.round(exams.reduce((a, e) => a + e.totalNet, 0) / exams.length));
      }

      const religious = religiousSnap.docs
        .map((d) => ({ id: d.id, ...d.data() } as ReligiousExamResult))
        .sort((a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0));
      if (religious.length > 0) {
        setLastReligious(religious[0]);
      }

      const evals = evalsSnap.docs
        .map((d) => ({ id: d.id, ...d.data() } as StudentEvaluation))
        .sort((a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0));
      if (evals.length > 0) {
        setLastEval(evals[0]);
      }

      setAbsentCount(attendanceSnap.size);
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
        subtitle={studentName ? `${user?.fullName || ''} - ${studentName}` : `Merhaba, ${user?.fullName || ''}`}
        onMenu={openDrawer}
      />

      <View style={styles.statsRow}>
        <StatCard title="Akademik Net" value={lastExam?.totalNet ?? '-'} icon="📝" color="#2563EB" />
        <StatCard title="Ortalama Net" value={avgNet || '-'} icon="📊" color="#16A34A" />
      </View>

      <View style={styles.statsRow}>
        <StatCard title="Dini Ders" value={lastReligious?.totalScore ?? '-'} icon="🕌" color="#059669" />
        <StatCard title="Devamsızlık" value={absentCount} icon="📋" color="#EF4444" />
      </View>

      {lastEval && (
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Son Değerlendirme</Text>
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
  statsRow: { flexDirection: 'row', paddingHorizontal: 12, marginBottom: 4 },
  section: { padding: 16 },
  sectionTitle: { fontSize: 18, fontWeight: '700', marginBottom: 12 },
  evalRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  evalScore: { fontSize: 15, fontWeight: '700' },
  evalDate: { fontSize: 12 },
  evalComment: { fontSize: 14, lineHeight: 20 },
});
