import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, Alert } from 'react-native';
import { useTheme } from '../../src/theme/ThemeContext';
import { useTeacherStore } from '../../src/store/teacherStore';
import { Card, Avatar, SearchBar, EmptyState, Loading, Header, Badge } from '../../src/components';
import { User } from '../../src/types';
import { useDrawer } from '../../src/context/DrawerContext';
import { SEVIYELER } from '../../src/constants';

export default function HocalarScreen() {
  const { theme } = useTheme();
  const { colors } = theme;
  const { open: openDrawer } = useDrawer();
  const { teachers, loading, fetchByRole, deleteTeacher } = useTeacherStore();
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchByRole('hoca');
  }, []);

  const filtered = teachers.filter((t) =>
    t.fullName.toLowerCase().includes(search.toLowerCase())
  );

  const handleDelete = (hoca: User) => {
    Alert.alert('Hoca Sil', `"${hoca.fullName}" hocayı silmek istediğinize emin misiniz?`, [
      { text: 'İptal', style: 'cancel' },
      { text: 'Sil', style: 'destructive', onPress: () => deleteTeacher(hoca.id) },
    ]);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header title="Hocalar" subtitle={`${teachers.length} hoca`} onMenu={openDrawer} />

      <View style={styles.content}>
        <SearchBar value={search} onChangeText={setSearch} placeholder="Hoca ara..." />
        {loading ? (
          <Loading />
        ) : filtered.length === 0 ? (
          <EmptyState icon="🕌" title="Hoca Bulunamadı" description="Henüz hoca kaydı yok." />
        ) : (
          <FlatList
            data={filtered}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => {
              const seviyeLabel = SEVIYELER.find((s) => s.value === item.seviye)?.label;
              return (
                <Card>
                  <View style={styles.row}>
                    <Avatar name={item.fullName} uri={item.profilePhoto} />
                    <View style={styles.info}>
                      <Text style={[styles.name, { color: colors.text }]}>{item.fullName}</Text>
                      <Text style={[styles.email, { color: colors.textSecondary }]}>{item.email}</Text>
                      <Text style={[styles.phone, { color: colors.textSecondary }]}>{item.phone}</Text>
                    </View>
                    <View style={styles.badges}>
                      <Badge label="Hoca" variant="warning" />
                      {seviyeLabel && <Badge label={seviyeLabel} variant="info" />}
                    </View>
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
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  info: { flex: 1 },
  badges: { gap: 4, alignItems: 'flex-end' },
  name: { fontSize: 15, fontWeight: '600' },
  email: { fontSize: 12, marginTop: 2 },
  phone: { fontSize: 12, marginTop: 1 },
});
