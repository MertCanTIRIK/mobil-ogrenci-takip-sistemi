import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../../src/firebase/config';
import { useTheme } from '../../src/theme/ThemeContext';
import { useAuthStore } from '../../src/store/authStore';
import { COLLECTIONS, EVALUATION_LEVELS } from '../../src/constants';
import { StudentEvaluation, ExamResult } from '../../src/types';
import { Card, Header, EmptyState, Loading, Badge } from '../../src/components';
import { formatDate, getEvaluationColor } from '../../src/utils/helpers';
import { LineChart } from 'react-native-gifted-charts';
import { useDrawer } from '../../src/context/DrawerContext';

export default function ParentReportsScreen() {
  const { theme } = useTheme();
  const { colors } = theme;
  const { open: openDrawer } = useDrawer();
  const user = useAuthStore((s) => s.user);
  const [evaluations, setEvaluations] = useState<StudentEvaluation[]>([]);
  const [exams, setExams] = useState<ExamResult[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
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

        const [evalsSnap, examsSnap] = await Promise.all([
          getDocs(
            query(
              collection(db, COLLECTIONS.STUDENT_EVALUATIONS),
              where('studentId', '==', studentId)
            )
          ),
          getDocs(
            query(
              collection(db, COLLECTIONS.EXAM_RESULTS),
              where('studentId', '==', studentId)
            )
          ),
        ]);
        const evs = evalsSnap.docs
          .map((d) => ({ id: d.id, ...d.data() } as StudentEvaluation))
          .sort((a, b) => {
            const aTime = a.createdAt?.toMillis?.() ?? 0;
            const bTime = b.createdAt?.toMillis?.() ?? 0;
            return bTime - aTime;
          });
        const exs = examsSnap.docs
          .map((d) => ({ id: d.id, ...d.data() } as ExamResult))
          .sort((a, b) => {
            const aTime = a.createdAt?.toMillis?.() ?? 0;
            const bTime = b.createdAt?.toMillis?.() ?? 0;
            return aTime - bTime;
          });
        setEvaluations(evs);
        setExams(exs);
      } catch {
        // silent
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [user]);

  if (loading) return <Loading message="Raporlar yükleniyor..." />;

  const lineData = exams.map((e) => ({
    value: e.totalNet,
    label: e.examName.slice(0, 4),
  }));

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      <Header title="Raporlar" onMenu={openDrawer} />

      <View style={styles.content}>
        {lineData.length > 1 && (
          <Card style={styles.chartCard}>
            <Text style={[styles.chartTitle, { color: colors.text }]}>Başarı Gelişimi</Text>
            <View style={{ alignItems: 'center' }}>
              <LineChart
                data={lineData}
                width={280}
                height={180}
                color="#2563EB"
                thickness={2}
                noOfSections={5}
                hideRules
                dataPointsColor="#2563EB"
                curved
                yAxisTextStyle={{ color: colors.textSecondary, fontSize: 11 }}
                xAxisLabelTextStyle={{ color: colors.textSecondary, fontSize: 10 }}
              />
            </View>
          </Card>
        )}

        <Text style={[styles.sectionTitle, { color: colors.text }]}>Hoca Değerlendirmeleri</Text>
        {evaluations.length === 0 ? (
          <EmptyState icon="⭐" title="Değerlendirme Yok" description="Henüz hoca değerlendirmesi yapılmamış." />
        ) : (
          evaluations.map((ev) => (
            <Card key={ev.id}>
              <View style={styles.evalHeader}>
                <View
                  style={[
                    styles.scoreCircle,
                    { backgroundColor: getEvaluationColor(ev.score) + '20', borderColor: getEvaluationColor(ev.score) },
                  ]}
                >
                  <Text style={[styles.scoreText, { color: getEvaluationColor(ev.score) }]}>
                    {ev.score}
                  </Text>
                </View>
                <View style={styles.evalInfo}>
                  <Badge
                    label={EVALUATION_LEVELS.find((l) => l.value === ev.level)?.label || ev.level}
                    variant={ev.score >= 70 ? 'success' : ev.score >= 50 ? 'warning' : 'error'}
                  />
                  <Text style={[styles.evalDate, { color: colors.textSecondary }]}>
                    {formatDate(ev.createdAt)}
                  </Text>
                </View>
              </View>
              <Text style={[styles.evalComment, { color: colors.text }]}>{ev.comment}</Text>
            </Card>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16 },
  chartCard: { padding: 16, marginBottom: 16 },
  chartTitle: { fontSize: 16, fontWeight: '700', marginBottom: 16 },
  sectionTitle: { fontSize: 18, fontWeight: '700', marginBottom: 12 },
  evalHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 8 },
  scoreCircle: {
    width: 48, height: 48, borderRadius: 24,
    alignItems: 'center', justifyContent: 'center', borderWidth: 2,
  },
  scoreText: { fontSize: 16, fontWeight: '700' },
  evalInfo: { flex: 1, gap: 4 },
  evalDate: { fontSize: 11 },
  evalComment: { fontSize: 14, lineHeight: 20 },
});
