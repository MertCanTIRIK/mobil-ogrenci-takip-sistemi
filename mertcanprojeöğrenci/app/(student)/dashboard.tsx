import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../../src/firebase/config';
import { useTheme } from '../../src/theme/ThemeContext';
import { useAuthStore } from '../../src/store/authStore';
import { COLLECTIONS } from '../../src/constants';
import { ExamResult } from '../../src/types';
import { StatCard, Card, Loading, Badge } from '../../src/components';
import { BarChart } from 'react-native-gifted-charts';

export default function StudentDashboard() {
  const { theme } = useTheme();
  const { colors } = theme;
  const user = useAuthStore((s) => s.user);
  const [lastExam, setLastExam] = useState<ExamResult | null>(null);
  const [avgNet, setAvgNet] = useState(0);
  const [examCount, setExamCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = useCallback(async () => {
    if (!user) return;
    try {
      const examsSnap = await getDocs(
        query(
          collection(db, COLLECTIONS.EXAM_RESULTS),
          where('studentId', '==', user.id)
        )
      );
      const exams = examsSnap.docs
        .map((d) => ({ id: d.id, ...d.data() } as ExamResult))
        .sort((a, b) => {
          const aTime = a.createdAt?.toMillis?.() ?? 0;
          const bTime = b.createdAt?.toMillis?.() ?? 0;
          return bTime - aTime;
        });
      setExamCount(exams.length);
      if (exams.length > 0) {
        setLastExam(exams[0]);
        setAvgNet(Math.round(exams.reduce((a, e) => a + e.totalNet, 0) / exams.length));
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

  const barData = lastExam
    ? [
        { value: lastExam.turkce, label: 'Trk', frontColor: '#2563EB' },
        { value: lastExam.matematik, label: 'Mat', frontColor: '#16A34A' },
        { value: lastExam.fen, label: 'Fen', frontColor: '#F59E0B' },
        { value: lastExam.sosyal, label: 'Sos', frontColor: '#EF4444' },
        { value: lastExam.ingilizce, label: 'İng', frontColor: '#8B5CF6' },
      ]
    : [];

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
        <StatCard title="Son Deneme" value={lastExam?.totalNet ?? '-'} icon="📝" color="#2563EB" />
        <StatCard title="Ortalama Net" value={avgNet || '-'} icon="📊" color="#16A34A" />
      </View>

      <View style={styles.statsRow}>
        <StatCard
          title="Başarı Durumu"
          value={avgNet >= 80 ? 'İyi' : avgNet >= 50 ? 'Orta' : avgNet > 0 ? 'Gelişmeli' : '-'}
          icon="🎯"
          color={avgNet >= 80 ? '#16A34A' : avgNet >= 50 ? '#F59E0B' : '#EF4444'}
        />
        <StatCard title="Sınav Sayısı" value={examCount} icon="📋" color="#8B5CF6" />
      </View>

      {lastExam && (
        <Card style={styles.chartCard}>
          <Text style={[styles.chartTitle, { color: colors.text }]}>Son Sınav Analizi</Text>
          <View style={{ alignItems: 'center' }}>
            <BarChart
              data={barData}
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
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { padding: 20, paddingBottom: 8 },
  greeting: { fontSize: 14 },
  name: { fontSize: 24, fontWeight: '800', marginTop: 4 },
  statsRow: { flexDirection: 'row', paddingHorizontal: 12, marginBottom: 4 },
  chartCard: { marginHorizontal: 16, padding: 16 },
  chartTitle: { fontSize: 16, fontWeight: '700', marginBottom: 16 },
});
