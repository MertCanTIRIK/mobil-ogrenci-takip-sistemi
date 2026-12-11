import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, Alert, TouchableOpacity } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTheme } from '../../src/theme/ThemeContext';
import { useClassStore } from '../../src/store/classStore';
import { Card, Button, Input, Modal, SearchBar, EmptyState, Loading, Header, Badge } from '../../src/components';
import { Class, ClassType } from '../../src/types';
import { CLASS_TYPES } from '../../src/constants';

export default function ClassesScreen() {
  const { theme } = useTheme();
  const { colors } = theme;
  const router = useRouter();
  const params = useLocalSearchParams<{ schoolId: string; schoolName: string }>();
  const { classes, loading, error, fetchClasses, addClass, updateClass, deleteClass } = useClassStore();
  const [search, setSearch] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [editingClass, setEditingClass] = useState<Class | null>(null);
  const [className, setClassName] = useState('');
  const [grade, setGrade] = useState('');
  const [classType, setClassType] = useState<ClassType>('akademik');

  useEffect(() => {
    if (params.schoolId) fetchClasses(params.schoolId);
  }, [params.schoolId]);

  useEffect(() => {
    if (error) {
      Alert.alert('Hata', error);
    }
  }, [error]);

  const filtered = classes.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase())
  );

  const handleSave = async () => {
    if (!className.trim() || !grade.trim()) {
      Alert.alert('Hata', 'Tüm alanları doldurunuz');
      return;
    }
    try {
      if (editingClass) {
        await updateClass(editingClass.id, { name: className, grade });
      } else {
        await addClass({ name: className, grade, schoolId: params.schoolId, type: classType });
      }
      setModalVisible(false);
      setClassName('');
      setGrade('');
      setClassType('akademik');
      setEditingClass(null);
    } catch {
      // Hata store'dan alert ile gösterilecek
    }
  };

  const handleDelete = (cls: Class) => {
    Alert.alert('Sınıf Sil', `"${cls.name}" sınıfını silmek istediğinize emin misiniz?`, [
      { text: 'İptal', style: 'cancel' },
      { text: 'Sil', style: 'destructive', onPress: () => deleteClass(cls.id) },
    ]);
  };

  const getTypeBadge = (type: ClassType | undefined) => {
    if (type === 'dini') return <Badge label="🕌 Dini Ders" variant="warning" />;
    return <Badge label="📚 Akademik" variant="info" />;
  };

  const renderClass = ({ item }: { item: Class }) => (
    <Card
      onPress={() =>
        router.push({
          pathname: '/(manager)/class-detail',
          params: { classId: item.id, className: item.name, schoolId: params.schoolId },
        })
      }
    >
      <View style={styles.row}>
        <View style={styles.info}>
          <View style={styles.nameRow}>
            <Text style={[styles.name, { color: colors.text }]}>{item.name}</Text>
            {getTypeBadge(item.type)}
          </View>
          <Text style={[styles.grade, { color: colors.textSecondary }]}>{item.grade}. Sınıf</Text>
          <Text style={[styles.tapHint, { color: colors.secondary }]}>Detay için dokun →</Text>
        </View>
        <View style={styles.actions}>
          <TouchableOpacity
            onPress={() => {
              setEditingClass(item);
              setClassName(item.name);
              setGrade(item.grade);
              setClassType(item.type || 'akademik');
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
              setClassType('akademik');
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
        {!editingClass && (
          <>
            <Text style={[styles.label, { color: colors.text }]}>Sınıf Tipi</Text>
            <View style={styles.typeRow}>
              {CLASS_TYPES.map((t) => (
                <Card
                  key={t.value}
                  onPress={() => setClassType(t.value as ClassType)}
                  style={[
                    styles.typeCard,
                    classType === t.value && { borderColor: colors.secondary, borderWidth: 2 },
                  ]}
                >
                  <Text style={{ color: colors.text, fontSize: 14 }}>
                    {t.icon} {t.label}
                  </Text>
                </Card>
              ))}
            </View>
          </>
        )}
        <Input label="Sınıf Adı" placeholder="Örn: 8-A" value={className} onChangeText={setClassName} />
        <Input label="Sınıf Seviyesi" placeholder="Örn: 8" value={grade} onChangeText={setGrade} keyboardType="number-pad" />
        <Button title="Kaydet" onPress={handleSave} loading={loading} variant="secondary" style={{ marginTop: 8 }} />
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { flex: 1, padding: 16 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  info: { flex: 1 },
  name: { fontSize: 16, fontWeight: '600' },
  grade: { fontSize: 13, marginTop: 2 },
  tapHint: { fontSize: 11, marginTop: 4, fontWeight: '500' },
  actions: { flexDirection: 'row', gap: 8 },
  actionBtn: { padding: 6 },
  addBtn: { paddingVertical: 8, paddingHorizontal: 16 },
  label: { fontSize: 14, fontWeight: '600', marginBottom: 8 },
  typeRow: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  typeCard: { flex: 1, paddingVertical: 10, alignItems: 'center' },
});
