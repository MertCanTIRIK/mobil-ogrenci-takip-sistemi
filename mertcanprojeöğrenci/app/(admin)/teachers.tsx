import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, Alert } from 'react-native';
import { useTheme } from '../../src/theme/ThemeContext';
import { useTeacherStore } from '../../src/store/teacherStore';
import { Card, Avatar, SearchBar, EmptyState, Loading, Header, Badge } from '../../src/components';
import { User } from '../../src/types';
import { useDrawer } from '../../src/context/DrawerContext';
import { BRANSLAR } from '../../src/constants';

export default function TeachersScreen() {
  const { theme } = useTheme();
  const { colors } = theme;
  const { open: openDrawer } = useDrawer();
  const { teachers, loading, fetchByRole, deleteTeacher } = useTeacherStore();
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchByRole('teacher');
  }, []);

  const filtered = teachers.filter((t) =>
    t.fullName.toLowerCase().includes(search.toLowerCase())
  );

  const handleDelete = (teacher: User) => {
    Alert.alert('Öğretmen Sil', `"${teacher.fullName}" öğretmeni silmek istediğinize emin misiniz?`, [
      { text: 'İptal', style: 'cancel' },
      { text: 'Sil', style: 'destructive', onPress: () => deleteTeacher(teacher.id) },
    ]);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header title="Öğretmenler" subtitle={`${teachers.length} öğretmen`} onMenu={openDrawer} />

      <View style={styles.content}>
        <SearchBar value={search} onChangeText={setSearch} placeholder="Öğretmen ara..." />
        {loading ? (
          <Loading />
        ) : filtered.length === 0 ? (
          <EmptyState icon="👩‍🏫" title="Öğretmen Bulunamadı" description="Henüz öğretmen kaydı yok." />
        ) : (
          <FlatList
            data={filtered}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => {
              const bransLabel = BRANSLAR.find((b) => b.value === item.brans)?.label;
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
                      <Badge label="Öğretmen" variant="info" />
                      {bransLabel && <Badge label={bransLabel} variant="success" />}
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
