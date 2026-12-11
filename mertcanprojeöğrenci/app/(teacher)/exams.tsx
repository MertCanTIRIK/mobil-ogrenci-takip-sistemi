import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, Alert, ScrollView } from 'react-native';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../../src/firebase/config';
import { useTheme } from '../../src/theme/ThemeContext';
import { useAuthStore } from '../../src/store/authStore';
import { useExamStore } from '../../src/store/examStore';
import { COLLECTIONS, BRANSLAR } from '../../src/constants';
import { Student, User } from '../../src/types';
import { Card, Button, Input, Modal, Header, EmptyState, Loading, Badge } from '../../src/components';
import { calculateTotalNet } from '../../src/utils/helpers';
import { useDrawer } from '../../src/context/DrawerContext';

interface StudentOption {
  id: string;
  name: string;
}

export default function ExamsScreen() {
  const { theme } = useTheme();
  const { colors } = theme;
  const { open: openDrawer } = useDrawer();
  const user = useAuthStore((s) => s.user);
  const { examResults, loading, fetchExamResults, addExamResult } = useExamStore();
  const [modalVisible, setModalVisible] = useState(false);
  const [students, setStudents] = useState<StudentOption[]>([]);
  const [selectedStudent, setSelectedStudent] = useState('');
  const [examName, setExamName] = useState('');
  const [turkce, setTurkce] = useState('');
  const [matematik, setMatematik] = useState('');
  const [fen, setFen] = useState('');
  const [sosyal, setSosyal] = useState('');
  const [ingilizce, setIngilizce] = useState('');

  const bransLabel = BRANSLAR.find((b) => b.value === user?.brans)?.label || '';

  useEffect(() => {
    if (user?.id) {
      fetchExamResults(undefined, user.id);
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
      turkce: Number(turkce) || 0,
      matematik: Number(matematik) || 0,
      fen: Number(fen) || 0,
      sosyal: Number(sosyal) || 0,
      ingilizce: Number(ingilizce) || 0,
    };

    await addExamResult({
      studentId: selectedStudent,
      teacherId: user?.id || '',
      examName,
      ...scores,
      totalNet: calculateTotalNet(scores),
    });

    setModalVisible(false);
    resetForm();
    Alert.alert('Başarılı', 'Sınav sonucu kaydedildi');
  };

  const resetForm = () => {
    setSelectedStudent('');
    setExamName('');
    setTurkce('');
    setMatematik('');
    setFen('');
    setSosyal('');
    setIngilizce('');
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header
        title="Sınav Sonuçları"
        subtitle={bransLabel ? `Branş: ${bransLabel}` : undefined}
        onMenu={openDrawer}
        rightAction={
          <Button title="+ Ekle" onPress={() => setModalVisible(true)} variant="secondary" style={styles.addBtn} />
        }
      />

      <View style={styles.content}>
        {loading ? (
          <Loading />
        ) : examResults.length === 0 ? (
          <EmptyState icon="📝" title="Sonuç Yok" description="Henüz sınav sonucu girmediniz." />
        ) : (
          <FlatList
            data={examResults}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <Card>
                <Text style={[styles.examName, { color: colors.text }]}>{item.examName}</Text>
                <View style={styles.scoresRow}>
                  <Text style={[styles.score, { color: colors.textSecondary }]}>Trk: {item.turkce}</Text>
                  <Text style={[styles.score, { color: colors.textSecondary }]}>Mat: {item.matematik}</Text>
                  <Text style={[styles.score, { color: colors.textSecondary }]}>Fen: {item.fen}</Text>
                  <Text style={[styles.score, { color: colors.textSecondary }]}>Sos: {item.sosyal}</Text>
                  <Text style={[styles.score, { color: colors.textSecondary }]}>İng: {item.ingilizce}</Text>
                </View>
                <Text style={[styles.totalNet, { color: colors.secondary }]}>
                  Toplam Net: {item.totalNet}
                </Text>
              </Card>
            )}
          />
        )}
      </View>

      <Modal visible={modalVisible} onClose={() => setModalVisible(false)} title="Sınav Sonucu Gir">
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

          <Input label="Sınav Adı" placeholder="Örn: TYT Deneme 1" value={examName} onChangeText={setExamName} />
          <Input label="Türkçe (0-40)" value={turkce} onChangeText={setTurkce} keyboardType="number-pad" />
          <Input label="Matematik (0-40)" value={matematik} onChangeText={setMatematik} keyboardType="number-pad" />
          <Input label="Fen (0-20)" value={fen} onChangeText={setFen} keyboardType="number-pad" />
          <Input label="Sosyal (0-20)" value={sosyal} onChangeText={setSosyal} keyboardType="number-pad" />
          <Input label="İngilizce (0-20)" value={ingilizce} onChangeText={setIngilizce} keyboardType="number-pad" />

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
  totalNet: { fontSize: 15, fontWeight: '700' },
  label: { fontSize: 14, fontWeight: '600', marginBottom: 8 },
  studentList: { marginBottom: 12 },
  studentChip: { paddingHorizontal: 12, paddingVertical: 8, marginRight: 8, marginBottom: 0 },
});
