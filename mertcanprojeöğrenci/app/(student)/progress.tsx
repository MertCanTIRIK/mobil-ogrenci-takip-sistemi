import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../../src/firebase/config';
import { useTheme } from '../../src/theme/ThemeContext';
import { useAuthStore } from '../../src/store/authStore';
import { COLLECTIONS } from '../../src/constants';
import { ExamResult, ReligiousExamResult } from '../../src/types';
import { Card, Header, EmptyState, Loading, StatCard } from '../../src/components';
import { LineChart, BarChart, PieChart } from 'react-native-gifted-charts';
import { useDrawer } from '../../src/context/DrawerContext';

export default function StudentProgressScreen() {
  const { theme } = useTheme();
  const { colors } = theme;
  const { open: openDrawer } = useDrawer();
  const user = useAuthStore((s) => s.user);
  const [exams, setExams] = useState<ExamResult[]>([]);
  const [religiousExams, setReligiousExams] = useState<ReligiousExamResult[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      if (!user) return;
      try {
        const [examSnap, relSnap] = await Promise.all([
          getDocs(query(collection(db, COLLECTIONS.EXAM_RESULTS), where('studentId', '==', user.id))),
          getDocs(query(collection(db, COLLECTIONS.RELIGIOUS_EXAM_RESULTS), where('studentId', '==', user.id))),
        ]);
        setExams(
          examSnap.docs
            .map((d) => ({ id: d.id, ...d.data() } as ExamResult))
            .sort((a, b) => (a.createdAt?.toMillis?.() ?? 0) - (b.createdAt?.toMillis?.() ?? 0))
        );
        setReligiousExams(
          relSnap.docs
            .map((d) => ({ id: d.id, ...d.data() } as ReligiousExamResult))
            .sort((a, b) => (a.createdAt?.toMillis?.() ?? 0) - (b.createdAt?.toMillis?.() ?? 0))
        );
      } catch {
        // silent
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [user]);

  if (loading) return <Loading message="Yükleniyor..." />;

  const hasAcademic = exams.length > 0;
  const hasReligious = religiousExams.length > 0;

  if (!hasAcademic && !hasReligious) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Header title="Gelişim Takibi" onMenu={openDrawer} />
        <EmptyState icon="📈" title="Henüz Veri Yok" description="Sınav sonuçları girildikçe gelişim grafikleriniz burada görünecek." />
      </View>
    );
  }

  const academicLineData = exams.map((e) => ({ value: e.totalNet, label: e.examName.slice(0, 4) }));
  const religiousLineData = religiousExams.map((e) => ({ value: e.totalScore, label: e.examName.slice(0, 4) }));

  const avgSubjects = hasAcademic
    ? {
        turkce: Math.round(exams.reduce((a, e) => a + e.turkce, 0) / exams.length),
        matematik: Math.round(exams.reduce((a, e) => a + e.matematik, 0) / exams.length),
        fen: Math.round(exams.reduce((a, e) => a + e.fen, 0) / exams.length),
        sosyal: Math.round(exams.reduce((a, e) => a + e.sosyal, 0) / exams.length),
        ingilizce: Math.round(exams.reduce((a, e) => a + e.ingilizce, 0) / exams.length),
      }
    : null;

  const avgReligious = hasReligious
    ? {
        kuran: Math.round(religiousExams.reduce((a, e) => a + e.kuran, 0) / religiousExams.length),
        tecvid: Math.round(religiousExams.reduce((a, e) => a + e.tecvid, 0) / religiousExams.length),
        diniBilgiler: Math.round(religiousExams.reduce((a, e) => a + e.diniBilgiler, 0) / religiousExams.length),
        arapca: Math.round(religiousExams.reduce((a, e) => a + e.arapca, 0) / religiousExams.length),
        siyer: Math.round(religiousExams.reduce((a, e) => a + e.siyer, 0) / religiousExams.length),
      }
    : null;

  const academicBarData = avgSubjects
    ? [
        { value: avgSubjects.turkce, label: 'Trk', frontColor: '#2563EB' },
        { value: avgSubjects.matematik, label: 'Mat', frontColor: '#16A34A' },
        { value: avgSubjects.fen, label: 'Fen', frontColor: '#F59E0B' },
        { value: avgSubjects.sosyal, label: 'Sos', frontColor: '#EF4444' },
        { value: avgSubjects.ingilizce, label: 'İng', frontColor: '#8B5CF6' },
      ]
    : [];

  const religiousBarData = avgReligious
    ? [
        { value: avgReligious.kuran, label: 'Kuran', frontColor: '#0D9488' },
        { value: avgReligious.tecvid, label: 'Tecvid', frontColor: '#7C3AED' },
        { value: avgReligious.diniBilgiler, label: 'Dini B.', frontColor: '#EA580C' },
        { value: avgReligious.arapca, label: 'Arapça', frontColor: '#2563EB' },
        { value: avgReligious.siyer, label: 'Siyer', frontColor: '#DC2626' },
      ]
    : [];

  const totalAvg = hasAcademic ? Math.round(exams.reduce((a, e) => a + e.totalNet, 0) / exams.length) : 0;
  const maxNet = hasAcademic ? Math.max(...exams.map((e) => e.totalNet)) : 0;
  const relAvg = hasReligious ? Math.round(religiousExams.reduce((a, e) => a + e.totalScore, 0) / religiousExams.length) : 0;
  const relMax = hasReligious ? Math.max(...religiousExams.map((e) => e.totalScore)) : 0;

  const pieData = avgSubjects
    ? [
        { value: avgSubjects.turkce, color: '#2563EB', text: 'Trk' },
        { value: avgSubjects.matematik, color: '#16A34A', text: 'Mat' },
        { value: avgSubjects.fen, color: '#F59E0B', text: 'Fen' },
        { value: avgSubjects.sosyal, color: '#EF4444', text: 'Sos' },
        { value: avgSubjects.ingilizce, color: '#8B5CF6', text: 'İng' },
      ]
    : [];

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      <Header title="Gelişim Takibi" onMenu={openDrawer} />

      <View style={styles.content}>
        <View style={styles.statsRow}>
          <StatCard title="Akademik Ort." value={totalAvg} icon="📊" color="#2563EB" />
          <StatCard title="En Yüksek Net" value={maxNet} icon="🏆" color="#16A34A" />
        </View>
        <View style={styles.statsRow}>
          <StatCard title="Dini Ders Ort." value={relAvg} icon="🕌" color="#0D9488" />
          <StatCard title="Dini En Yüksek" value={relMax} icon="⭐" color="#7C3AED" />
        </View>

        {academicLineData.length > 1 && (
          <Card style={styles.chartCard}>
            <Text style={[styles.chartTitle, { color: colors.text }]}>Akademik Net Gelişimi</Text>
            <View style={{ alignItems: 'center' }}>
              <LineChart
                data={academicLineData}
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

        {religiousLineData.length > 1 && (
          <Card style={styles.chartCard}>
            <Text style={[styles.chartTitle, { color: colors.text }]}>Dini Ders Puan Gelişimi</Text>
            <View style={{ alignItems: 'center' }}>
              <LineChart
                data={religiousLineData}
                width={280}
                height={180}
                color="#0D9488"
                thickness={2}
                noOfSections={5}
                hideRules
                dataPointsColor="#0D9488"
                curved
                yAxisTextStyle={{ color: colors.textSecondary, fontSize: 11 }}
                xAxisLabelTextStyle={{ color: colors.textSecondary, fontSize: 10 }}
              />
            </View>
          </Card>
        )}

        {academicBarData.length > 0 && (
          <Card style={styles.chartCard}>
            <Text style={[styles.chartTitle, { color: colors.text }]}>Akademik Ders Ortalamaları</Text>
            <View style={{ alignItems: 'center' }}>
              <BarChart
                data={academicBarData}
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

        {religiousBarData.length > 0 && (
          <Card style={styles.chartCard}>
            <Text style={[styles.chartTitle, { color: colors.text }]}>Dini Ders Ortalamaları</Text>
            <View style={{ alignItems: 'center' }}>
              <BarChart
                data={religiousBarData}
                width={280}
                barWidth={36}
                spacing={16}
                noOfSections={5}
                hideRules
                barBorderRadius={6}
                yAxisTextStyle={{ color: colors.textSecondary, fontSize: 11 }}
                xAxisLabelTextStyle={{ color: colors.textSecondary, fontSize: 10 }}
              />
            </View>
          </Card>
        )}

        {pieData.length > 0 && (
          <Card style={styles.chartCard}>
            <Text style={[styles.chartTitle, { color: colors.text }]}>Akademik Ders Dağılımı</Text>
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
        )}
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
