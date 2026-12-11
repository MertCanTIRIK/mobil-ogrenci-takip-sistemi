import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, Alert, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '../../src/theme/ThemeContext';
import { useSchoolStore } from '../../src/store/schoolStore';
import {
  Card,
  Button,
  Input,
  Modal,
  SearchBar,
  EmptyState,
  Loading,
  Header,
} from '../../src/components';
import { useDrawer } from '../../src/context/DrawerContext';
import { School } from '../../src/types';
import { formatDate } from '../../src/utils/helpers';

export default function SchoolsScreen() {
  const { theme } = useTheme();
  const { colors } = theme;
  const router = useRouter();
  const { open: openDrawer } = useDrawer();
  const { schools, loading, fetchSchools, addSchool, updateSchool, deleteSchool } =
    useSchoolStore();
  const [search, setSearch] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [editingSchool, setEditingSchool] = useState<School | null>(null);
  const [schoolName, setSchoolName] = useState('');

  useEffect(() => {
    fetchSchools();
  }, []);

  const filteredSchools = schools.filter((s) =>
    s.name.toLowerCase().includes(search.toLowerCase())
  );

  const handleSave = async () => {
    if (!schoolName.trim()) {
      Alert.alert('Hata', 'Kurum adı giriniz');
      return;
    }
    if (editingSchool) {
      await updateSchool(editingSchool.id, schoolName);
    } else {
      await addSchool(schoolName);
    }
    setModalVisible(false);
    setSchoolName('');
    setEditingSchool(null);
  };

  const handleDelete = (school: School) => {
    Alert.alert('Kurum Sil', `"${school.name}" kurumunu silmek istediğinize emin misiniz?`, [
      { text: 'İptal', style: 'cancel' },
      {
        text: 'Sil',
        style: 'destructive',
        onPress: () => deleteSchool(school.id),
      },
    ]);
  };

  const handleEdit = (school: School) => {
    setEditingSchool(school);
    setSchoolName(school.name);
    setModalVisible(true);
  };

  const renderSchool = ({ item }: { item: School }) => (
    <Card
      onPress={() => router.push({ pathname: '/(manager)/classes', params: { schoolId: item.id, schoolName: item.name } })}
    >
      <View style={styles.schoolRow}>
        <View style={styles.schoolInfo}>
          <Text style={[styles.schoolName, { color: colors.text }]}>{item.name}</Text>
          <Text style={[styles.schoolDate, { color: colors.textSecondary }]}>
            {formatDate(item.createdAt)}
          </Text>
        </View>
        <View style={styles.actions}>
          <TouchableOpacity onPress={() => handleEdit(item)} style={styles.actionBtn}>
            <Text style={{ fontSize: 16 }}>✏️</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => handleDelete(item)} style={styles.actionBtn}>
            <Text style={{ fontSize: 16 }}>🗑️</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Card>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header
        title="Kurumlar"
        subtitle={`${schools.length} kurum`}
        onMenu={openDrawer}
        rightAction={
          <Button
            title="+ Ekle"
            onPress={() => {
              setEditingSchool(null);
              setSchoolName('');
              setModalVisible(true);
            }}
            variant="secondary"
            style={styles.addBtn}
          />
        }
      />

      <View style={styles.content}>
        <SearchBar value={search} onChangeText={setSearch} placeholder="Kurum ara..." />

        {loading ? (
          <Loading />
        ) : filteredSchools.length === 0 ? (
          <EmptyState
            icon="🏠"
            title="Kurum Bulunamadı"
            description="Henüz kurum eklenmemiş veya aramanızla eşleşen sonuç yok."
            actionLabel="Kurum Ekle"
            onAction={() => setModalVisible(true)}
          />
        ) : (
          <FlatList
            data={filteredSchools}
            renderItem={renderSchool}
            keyExtractor={(item) => item.id}
            showsVerticalScrollIndicator={false}
          />
        )}
      </View>

      <Modal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        title={editingSchool ? 'Kurum Düzenle' : 'Yeni Kurum'}
      >
        <Input
          label="Kurum Adı"
          placeholder="Kurum adını giriniz"
          value={schoolName}
          onChangeText={setSchoolName}
          autoCapitalize="words"
        />
        <Button title="Kaydet" onPress={handleSave} loading={loading} variant="secondary" style={{ marginTop: 8 }} />
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { flex: 1, padding: 16 },
  schoolRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  schoolInfo: { flex: 1 },
  schoolName: { fontSize: 16, fontWeight: '600' },
  schoolDate: { fontSize: 12, marginTop: 4 },
  actions: { flexDirection: 'row', gap: 8 },
  actionBtn: { padding: 6 },
  addBtn: { paddingVertical: 8, paddingHorizontal: 16 },
});
