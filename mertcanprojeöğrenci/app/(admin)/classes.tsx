import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, Alert, TouchableOpacity } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTheme } from '../../src/theme/ThemeContext';
import { useClassStore } from '../../src/store/classStore';
import { Card, Button, Input, Modal, SearchBar, EmptyState, Loading, Header } from '../../src/components';
import { Class } from '../../src/types';

export default function ClassesScreen() {
  const { theme } = useTheme();
  const { colors } = theme;
  const router = useRouter();
  const params = useLocalSearchParams<{ schoolId: string; schoolName: string }>();
  const { classes, loading, fetchClasses, addClass, updateClass, deleteClass } = useClassStore();
  const [search, setSearch] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [editingClass, setEditingClass] = useState<Class | null>(null);
  const [className, setClassName] = useState('');
  const [grade, setGrade] = useState('');

  useEffect(() => {
    if (params.schoolId) fetchClasses(params.schoolId);
  }, [params.schoolId]);

  const filtered = classes.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase())
  );

  const handleSave = async () => {
    if (!className.trim() || !grade.trim()) {
      Alert.alert('Hata', 'Tüm alanları doldurunuz');
      return;
    }
    if (editingClass) {
      await updateClass(editingClass.id, { name: className, grade });
    } else {
      await addClass({ name: className, grade, schoolId: params.schoolId });
    }
    setModalVisible(false);
    setClassName('');
    setGrade('');
    setEditingClass(null);
  };

  const handleDelete = (cls: Class) => {
    Alert.alert('Sınıf Sil', `"${cls.name}" sınıfını silmek istediğinize emin misiniz?`, [
      { text: 'İptal', style: 'cancel' },
      { text: 'Sil', style: 'destructive', onPress: () => deleteClass(cls.id) },
    ]);
  };

  const renderClass = ({ item }: { item: Class }) => (
    <Card>
      <View style={styles.row}>
        <View style={styles.info}>
          <Text style={[styles.name, { color: colors.text }]}>{item.name}</Text>
          <Text style={[styles.grade, { color: colors.textSecondary }]}>{item.grade}. Sınıf</Text>
        </View>
        <View style={styles.actions}>
          <TouchableOpacity
            onPress={() => {
              setEditingClass(item);
              setClassName(item.name);
              setGrade(item.grade);
              setModalVisible(true);
            }}
            style={styles.actionBtn}
          >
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
        title={params.schoolName || 'Sınıflar'}
        subtitle={`${classes.length} sınıf`}
        onBack={() => router.back()}
        rightAction={
          <Button
            title="+ Ekle"
            onPress={() => {
              setEditingClass(null);
              setClassName('');
              setGrade('');
              setModalVisible(true);
            }}
            variant="secondary"
            style={styles.addBtn}
          />
        }
      />

      <View style={styles.content}>
        <SearchBar value={search} onChangeText={setSearch} placeholder="Sınıf ara..." />
        {loading ? (
          <Loading />
        ) : filtered.length === 0 ? (
          <EmptyState icon="📚" title="Sınıf Bulunamadı" description="Henüz sınıf eklenmemiş." />
        ) : (
          <FlatList data={filtered} renderItem={renderClass} keyExtractor={(i) => i.id} />
        )}
      </View>

      <Modal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        title={editingClass ? 'Sınıf Düzenle' : 'Yeni Sınıf'}
      >
        <Input label="Sınıf Adı" placeholder="Örn: 8-A" value={className} onChangeText={setClassName} />
        <Input label="Sınıf Seviyesi" placeholder="Örn: 8" value={grade} onChangeText={setGrade} keyboardType="number-pad" />
        <Button title="Kaydet" onPress={handleSave} loading={loading} style={{ marginTop: 8 }} />
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { flex: 1, padding: 16 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  info: { flex: 1 },
  name: { fontSize: 16, fontWeight: '600' },
  grade: { fontSize: 13, marginTop: 2 },
  actions: { flexDirection: 'row', gap: 8 },
  actionBtn: { padding: 6 },
  addBtn: { paddingVertical: 8, paddingHorizontal: 16 },
});
