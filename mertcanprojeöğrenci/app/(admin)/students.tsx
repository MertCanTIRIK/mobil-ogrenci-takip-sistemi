import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, Alert } from 'react-native';
import { useTheme } from '../../src/theme/ThemeContext';
import { useStudentStore } from '../../src/store/studentStore';
import { Card, Avatar, SearchBar, EmptyState, Loading, Header, Badge } from '../../src/components';
import { useDrawer } from '../../src/context/DrawerContext';

export default function StudentsScreen() {
  const { theme } = useTheme();
  const { colors } = theme;
  const { open: openDrawer } = useDrawer();
  const { students, loading, fetchStudents, deleteStudent } = useStudentStore();
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchStudents();
  }, []);

  const filtered = students.filter((s) =>
    (s.user?.fullName || '').toLowerCase().includes(search.toLowerCase())
  );

  const handleDelete = (id: string, name: string) => {
    Alert.alert('Öğrenci Sil', `"${name}" öğrencisini silmek istediğinize emin misiniz?`, [
      { text: 'İptal', style: 'cancel' },
      { text: 'Sil', style: 'destructive', onPress: () => deleteStudent(id) },
    ]);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header title="Öğrenciler" subtitle={`${students.length} öğrenci`} onMenu={openDrawer} />

      <View style={styles.content}>
        <SearchBar value={search} onChangeText={setSearch} placeholder="Öğrenci ara..." />
        {loading ? (
          <Loading />
        ) : filtered.length === 0 ? (
          <EmptyState icon="👨‍🎓" title="Öğrenci Bulunamadı" description="Henüz öğrenci kaydı yok." />
        ) : (
          <FlatList
            data={filtered}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <Card>
                <View style={styles.row}>
                  <Avatar name={item.user?.fullName || '?'} uri={item.user?.profilePhoto} />
                  <View style={styles.info}>
                    <Text style={[styles.name, { color: colors.text }]}>
                      {item.user?.fullName}
                    </Text>
                    <Text style={[styles.email, { color: colors.textSecondary }]}>
                      {item.user?.email}
                    </Text>
                  </View>
                  <Badge label="Öğrenci" variant="info" />
                </View>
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
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  info: { flex: 1 },
  name: { fontSize: 15, fontWeight: '600' },
  email: { fontSize: 12, marginTop: 2 },
});
