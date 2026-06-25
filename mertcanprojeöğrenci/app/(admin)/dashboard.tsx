import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../../src/firebase/config';
import { useTheme } from '../../src/theme/ThemeContext';
import { useAuthStore } from '../../src/store/authStore';
import { StatCard, Card, Loading } from '../../src/components';
import { COLLECTIONS } from '../../src/constants';
import { BarChart, PieChart } from 'react-native-gifted-charts';

interface DashboardStats {
  totalSchools: number;
  totalClasses: number;
  totalStudents: number;
  totalTeachers: number;
  totalParents: number;
}

export default function AdminDashboard() {
  const { theme } = useTheme();
  const { colors } = theme;
  const user = useAuthStore((s) => s.user);
  const [stats, setStats] = useState<DashboardStats>({
    totalSchools: 0,
    totalClasses: 0,
    totalStudents: 0,
    totalTeachers: 0,
    totalParents: 0,
  });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchStats = useCallback(async () => {
    try {
      const [schoolsSnap, classesSnap, studentsSnap, teachersSnap, parentsSnap] =
        await Promise.all([
          getDocs(collection(db, COLLECTIONS.SCHOOLS)),
          getDocs(collection(db, COLLECTIONS.CLASSES)),
          getDocs(collection(db, COLLECTIONS.STUDENTS)),
          getDocs(query(collection(db, COLLECTIONS.USERS), where('role', '==', 'teacher'))),
          getDocs(query(collection(db, COLLECTIONS.USERS), where('role', '==', 'parent'))),
        ]);

      setStats({
        totalSchools: schoolsSnap.size,
        totalClasses: classesSnap.size,
        totalStudents: studentsSnap.size,
        totalTeachers: teachersSnap.size,
        totalParents: parentsSnap.size,
      });
    } catch {
      // silent
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchStats();
  };

  if (loading) return <Loading message="Yükleniyor..." />;

  const pieData = [
    { value: stats.totalStudents, color: '#2563EB', text: 'Öğrenci' },
    { value: stats.totalTeachers, color: '#16A34A', text: 'Öğretmen' },
    { value: stats.totalParents, color: '#F59E0B', text: 'Veli' },
  ];

  const barData = [
    { value: stats.totalSchools, label: 'Okul', frontColor: '#2563EB' },
    { value: stats.totalClasses, label: 'Sınıf', frontColor: '#16A34A' },
    { value: stats.totalStudents, label: 'Öğrenci', frontColor: '#F59E0B' },
    { value: stats.totalTeachers, label: 'Öğretmen', frontColor: '#EF4444' },
  ];

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <View style={styles.header}>
        <Text style={[styles.greeting, { color: colors.textSecondary }]}>Hoş Geldiniz</Text>
        <Text style={[styles.name, { color: colors.text }]}>{user?.fullName}</Text>
      </View>

      <View style={styles.statsRow}>
        <StatCard title="Okullar" value={stats.totalSchools} icon="🏫" color="#2563EB" />
        <StatCard title="Sınıflar" value={stats.totalClasses} icon="📚" color="#16A34A" />
      </View>

      <View style={styles.statsRow}>
        <StatCard title="Öğrenciler" value={stats.totalStudents} icon="👨‍🎓" color="#F59E0B" />
        <StatCard title="Öğretmenler" value={stats.totalTeachers} icon="👩‍🏫" color="#EF4444" />
      </View>

      <View style={styles.statsRow}>
        <StatCard title="Veliler" value={stats.totalParents} icon="👨‍👩‍👧" color="#8B5CF6" />
      </View>

      <Card style={styles.chartCard}>
        <Text style={[styles.chartTitle, { color: colors.text }]}>Genel Dağılım</Text>
        <View style={styles.chartCenter}>
          <BarChart
            data={barData}
            width={280}
            barWidth={40}
            spacing={24}
            noOfSections={5}
            yAxisTextStyle={{ color: colors.textSecondary, fontSize: 11 }}
            xAxisLabelTextStyle={{ color: colors.textSecondary, fontSize: 11 }}
            hideRules
            barBorderRadius={6}
          />
        </View>
      </Card>

      <Card style={styles.chartCard}>
        <Text style={[styles.chartTitle, { color: colors.text }]}>Kullanıcı Dağılımı</Text>
        <View style={styles.chartCenter}>
          {(stats.totalStudents > 0 || stats.totalTeachers > 0 || stats.totalParents > 0) ? (
            <PieChart
              data={pieData}
              donut
              radius={80}
              innerRadius={50}
              textColor={colors.text}
              textSize={12}
              showTextBackground
              textBackgroundRadius={14}
            />
          ) : (
            <Text style={{ color: colors.textSecondary }}>Henüz veri yok</Text>
          )}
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

      <View style={{ height: 20 }} />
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
  chartCenter: { alignItems: 'center' },
  legend: { flexDirection: 'row', justifyContent: 'center', marginTop: 16, flexWrap: 'wrap', gap: 16 },
  legendItem: { flexDirection: 'row', alignItems: 'center' },
  legendDot: { width: 10, height: 10, borderRadius: 5, marginRight: 6 },
  legendText: { fontSize: 12 },
});
