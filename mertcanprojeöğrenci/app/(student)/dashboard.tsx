import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../../src/firebase/config';
import { useTheme } from '../../src/theme/ThemeContext';
import { useAuthStore } from '../../src/store/authStore';
import { COLLECTIONS } from '../../src/constants';
import { ExamResult, ReligiousExamResult } from '../../src/types';
import { StatCard, Card, Loading, Header } from '../../src/components';
import { BarChart } from 'react-native-gifted-charts';
import { useDrawer } from '../../src/context/DrawerContext';

export default function StudentDashboard() {
  const { theme } = useTheme();
  const { colors } = theme;
  const { open: openDrawer } = useDrawer();
  const user = useAuthStore((s) => s.user);
  const [lastExam, setLastExam] = useState<ExamResult | null>(null);
  const [lastReligious, setLastReligious] = useState<ReligiousExamResult | null>(null);
  const [avgNet, setAvgNet] = useState(0);
  const [examCount, setExamCount] = useState(0);
  const [religiousCount, setReligiousCount] = useState(0);
  const [avgReligious, setAvgReligious] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = useCallback(async () => {
    if (!user) return;
    try {
      const [examsSnap, religiousSnap] = await Promise.all([
        getDocs(query(collection(db, COLLECTIONS.EXAM_RESULTS), where('studentId', '==', user.id))),
        getDocs(query(collection(db, COLLECTIONS.RELIGIOUS_EXAM_RESULTS), where('studentId', '==', user.id))),
      ]);

      const exams = examsSnap.docs
        .map((d) => ({ id: d.id, ...d.data() } as ExamResult))
        .sort((a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0));
      setExamCount(exams.length);
      if (exams.length > 0) {
        setLastExam(exams[0]);
        setAvgNet(Math.round(exams.reduce((a, e) => a + e.totalNet, 0) / exams.length));
      }

      const religious = religiousSnap.docs
        .map((d) => ({ id: d.id, ...d.data() } as ReligiousExamResult))
        .sort((a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0));
      setReligiousCount(religious.length);
      if (religious.length > 0) {
        setLastReligious(religious[0]);
        setAvgReligious(Math.round(religious.reduce((a, e) => a + e.totalScore, 0) / religious.length));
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

  const religiousBarData = lastReligious
    ? [
        { value: lastReligious.kuran, label: 'Kur', frontColor: '#059669' },
        { value: lastReligious.tecvid, label: 'Tec', frontColor: '#0891B2' },
        { value: lastReligious.diniBilgiler, label: 'Din', frontColor: '#7C3AED' },
        { value: lastReligious.arapca, label: 'Arp', frontColor: '#DB2777' },
        { value: lastReligious.siyer, label: 'Siy', frontColor: '#EA580C' },
      ]
    : [];

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchData(); }} />}
    >
      <Header title="Panel" subtitle={`Merhaba, ${user?.fullName || ''}`} onMenu={openDrawer} />

      <View style={styles.statsRow}>
        <StatCard title="Akademik Net" value={lastExam?.totalNet ?? '-'} icon="📝" color="#2563EB" />
        <StatCard title="Ortalama Net" value={avgNet || '-'} icon="📊" color="#16A34A" />
      </View>

      <View style={styles.statsRow}>
        <StatCard title="Dini Ders Puan" value={lastReligious?.totalScore ?? '-'} icon="🕌" color="#059669" />
        <StatCard title="Dini Ortalama" value={avgReligious || '-'} icon="📖" color="#7C3AED" />
      </View>

      <View style={styles.statsRow}>
        <StatCard title="Akademik Sınav" value={examCount} icon="📋" color="#F59E0B" />
        <StatCard title="Dini Sınav" value={religiousCount} icon="📿" color="#0891B2" />
      </View>

      {lastExam && (
        <Card style={styles.chartCard}>
          <Text style={[styles.chartTitle, { color: colors.text }]}>Son Akademik Sınav</Text>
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

      {lastReligious && (
        <Card style={styles.chartCard}>
          <Text style={[styles.chartTitle, { color: colors.text }]}>Son Dini Ders Sınavı</Text>
          <View style={{ alignItems: 'center' }}>
            <BarChart
              data={religiousBarData}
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

      <View style={{ height: 20 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  statsRow: { flexDirection: 'row', paddingHorizontal: 12, marginBottom: 4 },
  chartCard: { marginHorizontal: 16, padding: 16, marginBottom: 12 },
  chartTitle: { fontSize: 16, fontWeight: '700', marginBottom: 16 },
});
