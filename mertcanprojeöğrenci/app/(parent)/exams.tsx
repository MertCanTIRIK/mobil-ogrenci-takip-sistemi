import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList } from 'react-native';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../../src/firebase/config';
import { useTheme } from '../../src/theme/ThemeContext';
import { useAuthStore } from '../../src/store/authStore';
import { COLLECTIONS } from '../../src/constants';
import { ExamResult } from '../../src/types';
import { Card, Header, EmptyState, Loading, Badge } from '../../src/components';
import { formatDate } from '../../src/utils/helpers';
import { BarChart } from 'react-native-gifted-charts';
import { useDrawer } from '../../src/context/DrawerContext';

export default function ParentExamsScreen() {
  const { theme } = useTheme();
  const { colors } = theme;
  const { open: openDrawer } = useDrawer();
  const user = useAuthStore((s) => s.user);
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
        const examsSnap = await getDocs(
          query(
            collection(db, COLLECTIONS.EXAM_RESULTS),
            where('studentId', '==', studentId)
          )
        );
        const results = examsSnap.docs
          .map((d) => ({ id: d.id, ...d.data() } as ExamResult))
          .sort((a, b) => {
            const aTime = a.createdAt?.toMillis?.() ?? 0;
            const bTime = b.createdAt?.toMillis?.() ?? 0;
            return bTime - aTime;
          });
        setExams(results);
      } catch {
        // silent
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [user]);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header title="Deneme Sonuçları" subtitle={`${exams.length} sınav`} onMenu={openDrawer} />
      <View style={styles.content}>
        {loading ? (
          <Loading />
        ) : exams.length === 0 ? (
          <EmptyState icon="📝" title="Sonuç Yok" description="Henüz deneme sonucu girilmemiş." />
        ) : (
          <FlatList
            data={exams}
            keyExtractor={(item) => item.id}
            ListHeaderComponent={
              exams.length > 0 ? (
                <Card style={styles.chartCard}>
                  <Text style={[styles.chartTitle, { color: colors.text }]}>Son Sınav Analizi</Text>
                  <View style={{ alignItems: 'center' }}>
                    <BarChart
                      data={[
                        { value: exams[0].turkce, label: 'Trk', frontColor: '#2563EB' },
                        { value: exams[0].matematik, label: 'Mat', frontColor: '#16A34A' },
                        { value: exams[0].fen, label: 'Fen', frontColor: '#F59E0B' },
                        { value: exams[0].sosyal, label: 'Sos', frontColor: '#EF4444' },
                        { value: exams[0].ingilizce, label: 'İng', frontColor: '#8B5CF6' },
                      ]}
                      width={280}
                      barWidth={36}
                      spacing={20}
                      noOfSections={5}
                      hideRules
                      barBorderRadius={6}
                      yAxisTextStyle={{ color: colors.textSecondary, fontSize: 11 }}
                      xAxisLabelTextStyle={{ color: colors.textSecondary, fontSize: 11 }}
                    />
                  </View>
                </Card>
              ) : null
            }
            renderItem={({ item }) => (
              <Card>
                <View style={styles.examHeader}>
                  <Text style={[styles.examName, { color: colors.text }]}>{item.examName}</Text>
                  <Badge
                    label={`${item.totalNet} Net`}
                    variant={item.totalNet >= 80 ? 'success' : item.totalNet >= 50 ? 'warning' : 'error'}
                  />
                </View>
                <View style={styles.scoresRow}>
                  <Text style={[styles.score, { color: colors.textSecondary }]}>Trk: {item.turkce}</Text>
                  <Text style={[styles.score, { color: colors.textSecondary }]}>Mat: {item.matematik}</Text>
                  <Text style={[styles.score, { color: colors.textSecondary }]}>Fen: {item.fen}</Text>
                  <Text style={[styles.score, { color: colors.textSecondary }]}>Sos: {item.sosyal}</Text>
                  <Text style={[styles.score, { color: colors.textSecondary }]}>İng: {item.ingilizce}</Text>
                </View>
                <Text style={[styles.date, { color: colors.textSecondary }]}>
                  {formatDate(item.createdAt)}
                </Text>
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
  chartCard: { padding: 16, marginBottom: 12 },
  chartTitle: { fontSize: 16, fontWeight: '700', marginBottom: 16 },
  examHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  examName: { fontSize: 16, fontWeight: '700' },
  scoresRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 8 },
  score: { fontSize: 13 },
  date: { fontSize: 11 },
});
