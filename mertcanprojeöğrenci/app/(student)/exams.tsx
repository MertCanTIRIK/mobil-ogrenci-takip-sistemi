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
import { useDrawer } from '../../src/context/DrawerContext';

export default function StudentExamsScreen() {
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
        const q = query(
          collection(db, COLLECTIONS.EXAM_RESULTS),
          where('studentId', '==', user.id)
        );
        const snap = await getDocs(q);
        const results = snap.docs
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
      <Header title="Sınav Sonuçlarım" subtitle={`${exams.length} sınav`} onMenu={openDrawer} />
      <View style={styles.content}>
        {loading ? (
          <Loading />
        ) : exams.length === 0 ? (
          <EmptyState icon="📝" title="Sonuç Yok" description="Henüz sınav sonucunuz bulunmuyor." />
        ) : (
          <FlatList
            data={exams}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <Card>
                <View style={styles.examHeader}>
                  <Text style={[styles.examName, { color: colors.text }]}>{item.examName}</Text>
                  <Badge
                    label={`${item.totalNet} Net`}
                    variant={item.totalNet >= 80 ? 'success' : item.totalNet >= 50 ? 'warning' : 'error'}
                  />
                </View>
                <View style={styles.scoresGrid}>
                  {[
                    { label: 'Türkçe', value: item.turkce, color: '#2563EB' },
                    { label: 'Matematik', value: item.matematik, color: '#16A34A' },
                    { label: 'Fen', value: item.fen, color: '#F59E0B' },
                    { label: 'Sosyal', value: item.sosyal, color: '#EF4444' },
                    { label: 'İngilizce', value: item.ingilizce, color: '#8B5CF6' },
                  ].map((s) => (
                    <View key={s.label} style={styles.scoreItem}>
                      <View style={[styles.scoreDot, { backgroundColor: s.color }]} />
                      <Text style={[styles.scoreLabel, { color: colors.textSecondary }]}>{s.label}</Text>
                      <Text style={[styles.scoreValue, { color: colors.text }]}>{s.value}</Text>
                    </View>
                  ))}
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
  examHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  examName: { fontSize: 16, fontWeight: '700' },
  scoresGrid: { gap: 8, marginBottom: 8 },
  scoreItem: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  scoreDot: { width: 8, height: 8, borderRadius: 4 },
  scoreLabel: { flex: 1, fontSize: 13 },
  scoreValue: { fontSize: 15, fontWeight: '600' },
  date: { fontSize: 11, marginTop: 4 },
});
