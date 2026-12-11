import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { collection, getDocs, query } from 'firebase/firestore';
import { db } from '../../src/firebase/config';
import { useTheme } from '../../src/theme/ThemeContext';
import { COLLECTIONS } from '../../src/constants';
import { ExamResult } from '../../src/types';
import { Card, Loading, Header } from '../../src/components';
import { BarChart, LineChart } from 'react-native-gifted-charts';
import { useDrawer } from '../../src/context/DrawerContext';

export default function ReportsScreen() {
  const { theme } = useTheme();
  const { colors } = theme;
  const { open: openDrawer } = useDrawer();
  const [results, setResults] = useState<ExamResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const q = query(collection(db, COLLECTIONS.EXAM_RESULTS));
      const snap = await getDocs(q);
      const allResults = snap.docs
        .map((d) => ({ id: d.id, ...d.data() } as ExamResult))
        .sort((a, b) => {
          const aTime = a.createdAt?.toMillis?.() ?? 0;
          const bTime = b.createdAt?.toMillis?.() ?? 0;
          return bTime - aTime;
        });
      setResults(allResults);
    } catch {
      // silent
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  if (loading) return <Loading message="Raporlar yükleniyor..." />;

  const avgBySubject = {
    turkce: results.length ? results.reduce((a, r) => a + r.turkce, 0) / results.length : 0,
    matematik: results.length ? results.reduce((a, r) => a + r.matematik, 0) / results.length : 0,
    fen: results.length ? results.reduce((a, r) => a + r.fen, 0) / results.length : 0,
    sosyal: results.length ? results.reduce((a, r) => a + r.sosyal, 0) / results.length : 0,
    ingilizce: results.length ? results.reduce((a, r) => a + r.ingilizce, 0) / results.length : 0,
  };

  const barData = [
    { value: Math.round(avgBySubject.turkce * 10) / 10, label: 'Trk', frontColor: '#2563EB' },
    { value: Math.round(avgBySubject.matematik * 10) / 10, label: 'Mat', frontColor: '#16A34A' },
    { value: Math.round(avgBySubject.fen * 10) / 10, label: 'Fen', frontColor: '#F59E0B' },
    { value: Math.round(avgBySubject.sosyal * 10) / 10, label: 'Sos', frontColor: '#EF4444' },
    { value: Math.round(avgBySubject.ingilizce * 10) / 10, label: 'İng', frontColor: '#8B5CF6' },
  ];

  const recentResults = results.slice(0, 10).reverse();
  const lineData = recentResults.map((r) => ({
    value: r.totalNet,
    label: r.examName.slice(0, 4),
  }));

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchData(); }} />}
    >
      <Header title="Raporlar" subtitle={`${results.length} sınav sonucu`} onMenu={openDrawer} />

      <View style={styles.content}>
        <Card style={styles.chartCard}>
          <Text style={[styles.chartTitle, { color: colors.text }]}>Ders Ortalamaları</Text>
          <View style={styles.chartCenter}>
            <BarChart
              data={barData}
              width={280}
              barWidth={36}
              spacing={20}
              noOfSections={5}
              yAxisTextStyle={{ color: colors.textSecondary, fontSize: 11 }}
              xAxisLabelTextStyle={{ color: colors.textSecondary, fontSize: 11 }}
              hideRules
              barBorderRadius={6}
            />
          </View>
        </Card>

        {lineData.length > 1 && (
          <Card style={styles.chartCard}>
            <Text style={[styles.chartTitle, { color: colors.text }]}>Net Gelişimi</Text>
            <View style={styles.chartCenter}>
              <LineChart
                data={lineData}
                width={280}
                height={180}
                color="#2563EB"
                thickness={2}
                noOfSections={5}
                yAxisTextStyle={{ color: colors.textSecondary, fontSize: 11 }}
                xAxisLabelTextStyle={{ color: colors.textSecondary, fontSize: 10 }}
                hideRules
                dataPointsColor="#2563EB"
                curved
              />
            </View>
          </Card>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16 },
  chartCard: { padding: 16, marginBottom: 12 },
  chartTitle: { fontSize: 16, fontWeight: '700', marginBottom: 16 },
  chartCenter: { alignItems: 'center' },
});
