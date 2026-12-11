import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, ScrollView } from 'react-native';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../../src/firebase/config';
import { useTheme } from '../../src/theme/ThemeContext';
import { useAuthStore } from '../../src/store/authStore';
import { COLLECTIONS, ATTENDANCE_STATUSES, YOKLAMA_TYPES } from '../../src/constants';
import { Attendance } from '../../src/types';
import { Card, Header, EmptyState, Loading, Badge } from '../../src/components';
import { useDrawer } from '../../src/context/DrawerContext';

type FilterType = 'all' | 'absent' | 'present';

export default function ParentAttendanceScreen() {
  const { theme } = useTheme();
  const { colors } = theme;
  const { open: openDrawer } = useDrawer();
  const user = useAuthStore((s) => s.user);
  const [records, setRecords] = useState<Attendance[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<FilterType>('all');

  useEffect(() => {
    const fetch = async () => {
      if (!user?.parentId) { setLoading(false); return; }
      try {
        const snap = await getDocs(
          query(collection(db, COLLECTIONS.ATTENDANCE), where('studentId', '==', user.parentId))
        );
        const yoklamaOrder: string[] = YOKLAMA_TYPES.map((t) => t.value as string);
        const list = snap.docs
          .map((d) => ({ id: d.id, ...d.data() } as Attendance))
          .sort((a, b) => {
            const dateCompare = b.date.localeCompare(a.date);
            if (dateCompare !== 0) return dateCompare;
            return yoklamaOrder.indexOf(a.yoklamaType || '') - yoklamaOrder.indexOf(b.yoklamaType || '');
          });
        setRecords(list);
      } catch {
        // silent
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [user]);

  const absentCount = records.filter((r) => r.status === 'absent').length;
  const presentCount = records.filter((r) => r.status === 'present').length;
  const excusedCount = records.filter((r) => r.status === 'excused').length;
  const yemekciCount = records.filter((r) => r.status === 'yemekci').length;

  const filteredRecords = filter === 'all'
    ? records
    : records.filter((r) => r.status === filter);

  const getYoklamaLabel = (yoklamaType?: string) => {
    if (!yoklamaType) return null;
    const found = YOKLAMA_TYPES.find((t) => t.value === yoklamaType);
    return found ? `${found.icon} ${found.label}` : yoklamaType;
  };

  const getStatusInfo = (status: string) => {
    const found = ATTENDANCE_STATUSES.find((s) => s.value === status);
    return found || { label: status, color: '#999' };
  };

  const getBadgeVariant = (status: string) => {
    switch (status) {
      case 'present': return 'success' as const;
      case 'absent': return 'error' as const;
      case 'excused': return 'info' as const;
      case 'yemekci': return 'warning' as const;
      default: return 'info' as const;
    }
  };

  const FILTERS: { value: FilterType; label: string }[] = [
    { value: 'all', label: `Tümü (${records.length})` },
    { value: 'absent', label: `Yok (${absentCount})` },
    { value: 'present', label: `Var (${presentCount})` },
  ];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header title="Yoklama" subtitle={`${records.length} kayıt`} onMenu={openDrawer} />

      <View style={styles.content}>
        <View style={styles.summaryRow}>
          <Card style={[styles.summaryCard, { borderLeftColor: '#16A34A' }]}>
            <Text style={[styles.summaryValue, { color: '#16A34A' }]}>{presentCount}</Text>
            <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>Var</Text>
          </Card>
          <Card style={[styles.summaryCard, { borderLeftColor: '#DC2626' }]}>
            <Text style={[styles.summaryValue, { color: '#DC2626' }]}>{absentCount}</Text>
            <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>Yok</Text>
          </Card>
          <Card style={[styles.summaryCard, { borderLeftColor: '#3B82F6' }]}>
            <Text style={[styles.summaryValue, { color: '#3B82F6' }]}>{excusedCount}</Text>
            <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>İzinli</Text>
          </Card>
          <Card style={[styles.summaryCard, { borderLeftColor: '#F59E0B' }]}>
            <Text style={[styles.summaryValue, { color: '#F59E0B' }]}>{yemekciCount}</Text>
            <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>Yemekçi</Text>
          </Card>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterRow}>
          {FILTERS.map((f) => (
            <Card
              key={f.value}
              onPress={() => setFilter(f.value)}
              style={[styles.filterChip, filter === f.value && { borderColor: colors.secondary, borderWidth: 2 }]}
            >
              <Text style={{ color: colors.text, fontSize: 12 }}>{f.label}</Text>
            </Card>
          ))}
        </ScrollView>

        {loading ? (
          <Loading />
        ) : filteredRecords.length === 0 ? (
          <EmptyState icon="📋" title="Kayıt Yok" description="Bu filtreye uygun yoklama kaydı bulunmuyor." />
        ) : (
          <FlatList
            data={filteredRecords}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => {
              const statusInfo = getStatusInfo(item.status);
              const yoklamaLabel = getYoklamaLabel(item.yoklamaType);
              return (
                <Card>
                  <View style={styles.row}>
                    <View style={styles.info}>
                      <Text style={[styles.date, { color: colors.text }]}>{item.date}</Text>
                      {yoklamaLabel && (
                        <Text style={[styles.yoklamaText, { color: colors.textSecondary }]}>{yoklamaLabel}</Text>
                      )}
                    </View>
                    <Badge label={statusInfo.label} variant={getBadgeVariant(item.status)} />
                  </View>
                </Card>
              );
            }}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { flex: 1, padding: 16 },
  summaryRow: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  summaryCard: { flex: 1, borderLeftWidth: 3, alignItems: 'center', padding: 10 },
  summaryValue: { fontSize: 22, fontWeight: '800' },
  summaryLabel: { fontSize: 11, marginTop: 2 },
  filterRow: { marginBottom: 12, maxHeight: 44 },
  filterChip: { paddingHorizontal: 10, paddingVertical: 6, marginRight: 6 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  info: { flex: 1 },
  date: { fontSize: 15, fontWeight: '600' },
  yoklamaText: { fontSize: 13, marginTop: 3 },
});
