import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../../src/firebase/config';
import { useTheme } from '../../src/theme/ThemeContext';
import { useAuthStore } from '../../src/store/authStore';
import { COLLECTIONS } from '../../src/constants';
import { ExamResult } from '../../src/types';
import { Card, Header, EmptyState, Loading, StatCard } from '../../src/components';
import { LineChart, BarChart, PieChart } from 'react-native-gifted-charts';
import { useDrawer } from '../../src/context/DrawerContext';

export default function StudentProgressScreen() {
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
            return aTime - bTime;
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

  if (loading) return <Loading message="Yükleniyor..." />;

  if (exams.length === 0) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Header title="Gelişim Takibi" onMenu={openDrawer} />
        <EmptyState icon="📈" title="Henüz Veri Yok" description="Sınav sonuçları girildikçe gelişim grafikleriniz burada görünecek." />
      </View>
    );
  }

  const lineData = exams.map((e) => ({
    value: e.totalNet,
    label: e.examName.slice(0, 4),
  }));

  const avgSubjects = {
    turkce: Math.round(exams.reduce((a, e) => a + e.turkce, 0) / exams.length),
    matematik: Math.round(exams.reduce((a, e) => a + e.matematik, 0) / exams.length),
    fen: Math.round(exams.reduce((a, e) => a + e.fen, 0) / exams.length),
    sosyal: Math.round(exams.reduce((a, e) => a + e.sosyal, 0) / exams.length),
    ingilizce: Math.round(exams.reduce((a, e) => a + e.ingilizce, 0) / exams.length),
  };

  const barData = [
    { value: avgSubjects.turkce, label: 'Trk', frontColor: '#2563EB' },
    { value: avgSubjects.matematik, label: 'Mat', frontColor: '#16A34A' },
    { value: avgSubjects.fen, label: 'Fen', frontColor: '#F59E0B' },
    { value: avgSubjects.sosyal, label: 'Sos', frontColor: '#EF4444' },
    { value: avgSubjects.ingilizce, label: 'İng', frontColor: '#8B5CF6' },
  ];

  const totalAvg = Math.round(exams.reduce((a, e) => a + e.totalNet, 0) / exams.length);
  const maxNet = Math.max(...exams.map((e) => e.totalNet));
  const minNet = Math.min(...exams.map((e) => e.totalNet));

  const pieData = [
    { value: avgSubjects.turkce, color: '#2563EB', text: 'Trk' },
    { value: avgSubjects.matematik, color: '#16A34A', text: 'Mat' },
    { value: avgSubjects.fen, color: '#F59E0B', text: 'Fen' },
    { value: avgSubjects.sosyal, color: '#EF4444', text: 'Sos' },
    { value: avgSubjects.ingilizce, color: '#8B5CF6', text: 'İng' },
  ];

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      <Header title="Gelişim Takibi" onMenu={openDrawer} />

      <View style={styles.content}>
        <View style={styles.statsRow}>
          <StatCard title="Ortalama" value={totalAvg} icon="📊" color="#2563EB" />
          <StatCard title="En Yüksek" value={maxNet} icon="🏆" color="#16A34A" />
        </View>
        <View style={styles.statsRow}>
          <StatCard title="En Düşük" value={minNet} icon="📉" color="#EF4444" />
          <StatCard title="Sınav" value={exams.length} icon="📋" color="#8B5CF6" />
        </View>

        {lineData.length > 1 && (
          <Card style={styles.chartCard}>
            <Text style={[styles.chartTitle, { color: colors.text }]}>Net Gelişimi</Text>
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

        <Card style={styles.chartCard}>
          <Text style={[styles.chartTitle, { color: colors.text }]}>Ders Ortalamaları</Text>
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

        <Card style={styles.chartCard}>
          <Text style={[styles.chartTitle, { color: colors.text }]}>Ders Dağılımı</Text>
          <View style={{ alignItems: 'center' }}>
            <PieChart
              data={pieData}
              donut
              radius={80}
              innerRadius={50}
              textColor={colors.text}
              textSize={11}
              showTextBackground
              textBackgroundRadius={14}
            />
          </View>
          <View style={styles.legend}>
            {pieData.map((item) => (
              <View key={item.text} style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: item.color }]} />
                <Text style={[styles.legendText, { color: colors.textSecondary }]}>
                  {item.text}: {item.value}
                </Text>
              </View>
            ))}
          </View>
        </Card>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, paddingBottom: 32 },
  statsRow: { flexDirection: 'row', marginBottom: 4, marginHorizontal: -4 },
  chartCard: { padding: 16, marginBottom: 12 },
  chartTitle: { fontSize: 16, fontWeight: '700', marginBottom: 16 },
  legend: { flexDirection: 'row', justifyContent: 'center', marginTop: 16, flexWrap: 'wrap', gap: 12 },
  legendItem: { flexDirection: 'row', alignItems: 'center' },
  legendDot: { width: 10, height: 10, borderRadius: 5, marginRight: 6 },
  legendText: { fontSize: 12 },
});
