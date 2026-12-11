import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../../src/firebase/config';
import { useTheme } from '../../src/theme/ThemeContext';
import { useAuthStore } from '../../src/store/authStore';
import { COLLECTIONS } from '../../src/constants';
import { ExamResult, ReligiousExamResult } from '../../src/types';
import { Card, Header, EmptyState, Loading, Badge } from '../../src/components';
import { formatDate } from '../../src/utils/helpers';
import { useDrawer } from '../../src/context/DrawerContext';

type TabType = 'akademik' | 'dini';

export default function ParentExamsScreen() {
  const { theme } = useTheme();
  const { colors } = theme;
  const { open: openDrawer } = useDrawer();
  const user = useAuthStore((s) => s.user);
  const [exams, setExams] = useState<ExamResult[]>([]);
  const [religiousExams, setReligiousExams] = useState<ReligiousExamResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<TabType>('akademik');

  useEffect(() => {
    const fetch = async () => {
      if (!user) return;
      try {
        const studentsSnap = await getDocs(
          query(collection(db, COLLECTIONS.STUDENTS), where('parentId', '==', user.id))
        );
        if (studentsSnap.empty) { setLoading(false); return; }

        const studentId = studentsSnap.docs[0].id;

        const [examSnap, religiousSnap] = await Promise.all([
          getDocs(query(collection(db, COLLECTIONS.EXAM_RESULTS), where('studentId', '==', studentId))),
          getDocs(query(collection(db, COLLECTIONS.RELIGIOUS_EXAM_RESULTS), where('studentId', '==', studentId))),
        ]);

        setExams(
          examSnap.docs
            .map((d) => ({ id: d.id, ...d.data() } as ExamResult))
            .sort((a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0))
        );
        setReligiousExams(
          religiousSnap.docs
            .map((d) => ({ id: d.id, ...d.data() } as ReligiousExamResult))
            .sort((a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0))
        );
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
      <Header title="Sınav Sonuçları" onMenu={openDrawer} />

      <View style={[styles.tabRow, { borderBottomColor: colors.border }]}>
        <TouchableOpacity
          style={[styles.tab, tab === 'akademik' && { borderBottomColor: colors.secondary, borderBottomWidth: 2 }]}
          onPress={() => setTab('akademik')}
        >
          <Text style={[styles.tabText, { color: tab === 'akademik' ? colors.secondary : colors.textSecondary }]}>
            📚 Akademik ({exams.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, tab === 'dini' && { borderBottomColor: colors.secondary, borderBottomWidth: 2 }]}
          onPress={() => setTab('dini')}
        >
          <Text style={[styles.tabText, { color: tab === 'dini' ? colors.secondary : colors.textSecondary }]}>
            🕌 Dini Ders ({religiousExams.length})
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        {loading ? (
          <Loading />
        ) : tab === 'akademik' ? (
          exams.length === 0 ? (
            <EmptyState icon="📝" title="Sonuç Yok" description="Henüz akademik sınav sonucu yok." />
          ) : (
            <FlatList
              data={exams}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <Card>
                  <View style={styles.examHeader}>
                    <Text style={[styles.examName, { color: colors.text }]}>{item.examName}</Text>
                    <Badge label={`${item.totalNet} Net`} variant={item.totalNet >= 80 ? 'success' : item.totalNet >= 50 ? 'warning' : 'error'} />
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
                  <Text style={[styles.date, { color: colors.textSecondary }]}>{formatDate(item.createdAt)}</Text>
                </Card>
              )}
            />
          )
        ) : religiousExams.length === 0 ? (
          <EmptyState icon="🕌" title="Sonuç Yok" description="Henüz dini ders sınav sonucu yok." />
        ) : (
          <FlatList
            data={religiousExams}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <Card>
                <View style={styles.examHeader}>
                  <Text style={[styles.examName, { color: colors.text }]}>{item.examName}</Text>
                  <Badge label={`${item.totalScore} Puan`} variant={item.totalScore >= 80 ? 'success' : item.totalScore >= 50 ? 'warning' : 'error'} />
                </View>
                <View style={styles.scoresGrid}>
                  {[
                    { label: "Kur'an", value: item.kuran, color: '#059669' },
                    { label: 'Tecvid', value: item.tecvid, color: '#0891B2' },
                    { label: 'Dini Bilgiler', value: item.diniBilgiler, color: '#7C3AED' },
                    { label: 'Arapça', value: item.arapca, color: '#DB2777' },
                    { label: 'Siyer', value: item.siyer, color: '#EA580C' },
                  ].map((s) => (
                    <View key={s.label} style={styles.scoreItem}>
                      <View style={[styles.scoreDot, { backgroundColor: s.color }]} />
                      <Text style={[styles.scoreLabel, { color: colors.textSecondary }]}>{s.label}</Text>
                      <Text style={[styles.scoreValue, { color: colors.text }]}>{s.value}</Text>
                    </View>
                  ))}
                </View>
                <Text style={[styles.date, { color: colors.textSecondary }]}>{formatDate(item.createdAt)}</Text>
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
  tabRow: { flexDirection: 'row', borderBottomWidth: 1 },
  tab: { flex: 1, paddingVertical: 12, alignItems: 'center' },
  tabText: { fontSize: 14, fontWeight: '600' },
  examHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  examName: { fontSize: 16, fontWeight: '700' },
  scoresGrid: { gap: 8, marginBottom: 8 },
  scoreItem: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  scoreDot: { width: 8, height: 8, borderRadius: 4 },
  scoreLabel: { flex: 1, fontSize: 13 },
  scoreValue: { fontSize: 15, fontWeight: '600' },
  date: { fontSize: 11, marginTop: 4 },
});
