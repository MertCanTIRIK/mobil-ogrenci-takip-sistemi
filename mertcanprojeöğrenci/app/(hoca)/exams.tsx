import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, Alert, ScrollView } from 'react-native';
import { collection, getDocs, query, where, doc, getDoc } from 'firebase/firestore';
import { db } from '../../src/firebase/config';
import { useTheme } from '../../src/theme/ThemeContext';
import { useAuthStore } from '../../src/store/authStore';
import { useExamStore } from '../../src/store/examStore';
import { COLLECTIONS, RELIGIOUS_SUBJECTS } from '../../src/constants';
import { Student, User, Class } from '../../src/types';
import { Card, Button, Input, Modal, Header, EmptyState, Loading } from '../../src/components';
import { useDrawer } from '../../src/context/DrawerContext';

interface StudentOption {
  id: string;
  name: string;
}

export default function HocaExamsScreen() {
  const { theme } = useTheme();
  const { colors } = theme;
  const { open: openDrawer } = useDrawer();
  const user = useAuthStore((s) => s.user);
  const { religiousResults, loading, fetchReligiousResults, addReligiousResult } = useExamStore();
  const [modalVisible, setModalVisible] = useState(false);
  const [students, setStudents] = useState<StudentOption[]>([]);
  const [selectedStudent, setSelectedStudent] = useState('');
  const [examName, setExamName] = useState('');
  const [kuran, setKuran] = useState('');
  const [tecvid, setTecvid] = useState('');
  const [diniBilgiler, setDiniBilgiler] = useState('');
  const [arapca, setArapca] = useState('');
  const [siyer, setSiyer] = useState('');

  useEffect(() => {
    if (user?.id) {
      fetchReligiousResults(undefined, user.id);
    }
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    if (!user) return;
    const classIds = user.classIds || (user.classId ? [user.classId] : []);
    const studentList: StudentOption[] = [];

    for (const cid of classIds) {
      try {
        const q = query(collection(db, COLLECTIONS.STUDENTS), where('classId', '==', cid));
        const snap = await getDocs(q);
        for (const d of snap.docs) {
          if (studentList.find((s) => s.id === d.id)) continue;
          const student = d.data() as Student;
          const userDoc = await getDocs(
            query(collection(db, COLLECTIONS.USERS), where('__name__', '==', student.userId))
          );
          if (!userDoc.empty) {
            const userData = userDoc.docs[0].data() as User;
            studentList.push({ id: d.id, name: userData.fullName });
          }
        }
      } catch {
        // silent
      }
    }

    setStudents(studentList);
  };

  const handleSave = async () => {
    if (!selectedStudent || !examName) {
      Alert.alert('Hata', 'Öğrenci ve sınav adı gereklidir');
      return;
    }

    const scores = {
      kuran: Number(kuran) || 0,
      tecvid: Number(tecvid) || 0,
      diniBilgiler: Number(diniBilgiler) || 0,
      arapca: Number(arapca) || 0,
      siyer: Number(siyer) || 0,
    };

    const totalScore = scores.kuran + scores.tecvid + scores.diniBilgiler + scores.arapca + scores.siyer;

    await addReligiousResult({
      studentId: selectedStudent,
      hocaId: user?.id || '',
      examName,
      ...scores,
      totalScore,
    });

    setModalVisible(false);
    resetForm();
    Alert.alert('Başarılı', 'Dini ders sonucu kaydedildi');
  };

  const resetForm = () => {
    setSelectedStudent('');
    setExamName('');
    setKuran('');
    setTecvid('');
    setDiniBilgiler('');
    setArapca('');
    setSiyer('');
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header
        title="Dini Ders Sonuçları"
        onMenu={openDrawer}
        rightAction={
          <Button title="+ Ekle" onPress={() => setModalVisible(true)} variant="secondary" style={styles.addBtn} />
        }
      />

      <View style={styles.content}>
        {loading ? (
          <Loading />
        ) : religiousResults.length === 0 ? (
          <EmptyState icon="🕌" title="Sonuç Yok" description="Henüz dini ders sonucu girmediniz." />
        ) : (
          <FlatList
            data={religiousResults}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <Card>
                <Text style={[styles.examName, { color: colors.text }]}>{item.examName}</Text>
                <View style={styles.scoresRow}>
                  {RELIGIOUS_SUBJECTS.map((s) => {
                    const val = item[s.key as keyof Pick<typeof item, 'kuran' | 'tecvid' | 'diniBilgiler' | 'arapca' | 'siyer'>];
                    return (
                      <Text key={s.key} style={[styles.score, { color: colors.textSecondary }]}>
                        {s.label}: {val}
                      </Text>
                    );
                  })}
                </View>
                <Text style={[styles.totalScore, { color: colors.secondary }]}>
                  Toplam: {item.totalScore}
                </Text>
              </Card>
            )}
          />
        )}
      </View>

      <Modal visible={modalVisible} onClose={() => setModalVisible(false)} title="Dini Ders Sonucu Gir">
        <ScrollView style={{ maxHeight: 400 }}>
          <Text style={[styles.label, { color: colors.text }]}>Öğrenci Seçin</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.studentList}>
            {students.map((s) => (
              <Card
                key={s.id}
                onPress={() => setSelectedStudent(s.id)}
                style={[
                  styles.studentChip,
                  selectedStudent === s.id && { borderColor: colors.secondary, borderWidth: 2 },
                ]}
              >
                <Text style={{ color: colors.text, fontSize: 13 }}>{s.name}</Text>
              </Card>
            ))}
          </ScrollView>

          <Input label="Sınav Adı" placeholder="Örn: Haftalık Değerlendirme 1" value={examName} onChangeText={setExamName} />
          <Input label="Kur'an-ı Kerim (0-100)" value={kuran} onChangeText={setKuran} keyboardType="number-pad" />
          <Input label="Tecvid (0-100)" value={tecvid} onChangeText={setTecvid} keyboardType="number-pad" />
          <Input label="Dini Bilgiler (0-100)" value={diniBilgiler} onChangeText={setDiniBilgiler} keyboardType="number-pad" />
          <Input label="Arapça (0-100)" value={arapca} onChangeText={setArapca} keyboardType="number-pad" />
          <Input label="Siyer (0-100)" value={siyer} onChangeText={setSiyer} keyboardType="number-pad" />

          <Button title="Kaydet" onPress={handleSave} loading={loading} variant="secondary" style={{ marginTop: 8 }} />
        </ScrollView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { flex: 1, padding: 16 },
  addBtn: { paddingVertical: 8, paddingHorizontal: 16 },
  examName: { fontSize: 16, fontWeight: '700', marginBottom: 8 },
  scoresRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 8 },
  score: { fontSize: 13 },
  totalScore: { fontSize: 15, fontWeight: '700' },
  label: { fontSize: 14, fontWeight: '600', marginBottom: 8 },
  studentList: { marginBottom: 12 },
  studentChip: { paddingHorizontal: 12, paddingVertical: 8, marginRight: 8, marginBottom: 0 },
});
