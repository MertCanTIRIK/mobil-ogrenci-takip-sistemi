import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, Alert, ScrollView } from 'react-native';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../../src/firebase/config';
import { useTheme } from '../../src/theme/ThemeContext';
import { useAuthStore } from '../../src/store/authStore';
import { useEvaluationStore } from '../../src/store/evaluationStore';
import { COLLECTIONS, EVALUATION_LEVELS } from '../../src/constants';
import { Student, User } from '../../src/types';
import { Card, Button, Input, Modal, Header, EmptyState, Loading, Badge } from '../../src/components';
import { getEvaluationColor, formatDate } from '../../src/utils/helpers';
import { useDrawer } from '../../src/context/DrawerContext';

interface StudentOption {
  id: string;
  name: string;
}

export default function EvaluationsScreen() {
  const { theme } = useTheme();
  const { colors } = theme;
  const { open: openDrawer } = useDrawer();
  const user = useAuthStore((s) => s.user);
  const { studentEvaluations, loading, fetchStudentEvaluations, addStudentEvaluation } =
    useEvaluationStore();
  const [modalVisible, setModalVisible] = useState(false);
  const [students, setStudents] = useState<StudentOption[]>([]);
  const [selectedStudent, setSelectedStudent] = useState('');
  const [score, setScore] = useState('');
  const [level, setLevel] = useState('');
  const [comment, setComment] = useState('');

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    if (!user) return;
    try {
      const q = query(
        collection(db, COLLECTIONS.STUDENTS),
        where('schoolId', '==', user.schoolId)
      );
      const snap = await getDocs(q);
      const list: StudentOption[] = [];
      for (const d of snap.docs) {
        const student = d.data() as Student;
        const userDoc = await getDocs(
          query(collection(db, COLLECTIONS.USERS), where('__name__', '==', student.userId))
        );
        if (!userDoc.empty) {
          const userData = userDoc.docs[0].data() as User;
          list.push({ id: d.id, name: userData.fullName });
        }
      }
      setStudents(list);
      if (list.length > 0) {
        setSelectedStudent(list[0].id);
        // Sadece kendi değerlendirmelerini getir (teacherId filtresi)
        fetchStudentEvaluations(list[0].id, user.id);
      }
    } catch {
      // silent
    }
  };

  const handleStudentSelect = (studentId: string) => {
    setSelectedStudent(studentId);
    if (user?.id) {
      // Sadece kendi değerlendirmelerini getir
      fetchStudentEvaluations(studentId, user.id);
    }
  };

  const handleSave = async () => {
    if (!selectedStudent || !score || !level || !comment) {
      Alert.alert('Hata', 'Tüm alanları doldurunuz');
      return;
    }
    await addStudentEvaluation({
      studentId: selectedStudent,
      teacherId: user?.id || '',
      score: Number(score),
      level,
      comment,
    });
    setModalVisible(false);
    setScore('');
    setLevel('');
    setComment('');
    Alert.alert('Başarılı', 'Değerlendirme kaydedildi');
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header
        title="Değerlendirmeler"
        onMenu={openDrawer}
        rightAction={
          <Button title="+ Ekle" onPress={() => setModalVisible(true)} variant="secondary" style={styles.addBtn} />
        }
      />

      <View style={styles.content}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.studentFilter}>
          {students.map((s) => (
            <Card
              key={s.id}
              onPress={() => handleStudentSelect(s.id)}
              style={[
                styles.filterChip,
                selectedStudent === s.id && { borderColor: colors.secondary, borderWidth: 2 },
              ]}
            >
              <Text style={{ color: colors.text, fontSize: 13 }}>{s.name}</Text>
            </Card>
          ))}
        </ScrollView>

        {loading ? (
          <Loading />
        ) : studentEvaluations.length === 0 ? (
          <EmptyState icon="⭐" title="Değerlendirme Yok" description="Bu öğrenci için değerlendirme yapmadınız." />
        ) : (
          <FlatList
            data={studentEvaluations}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <Card>
                <View style={styles.evalHeader}>
                  <View
                    style={[
                      styles.scoreCircle,
                      { backgroundColor: getEvaluationColor(item.score) + '20', borderColor: getEvaluationColor(item.score) },
                    ]}
                  >
                    <Text style={[styles.scoreText, { color: getEvaluationColor(item.score) }]}>
                      {item.score}
                    </Text>
                  </View>
                  <View style={styles.evalInfo}>
                    <Badge
                      label={EVALUATION_LEVELS.find((l) => l.value === item.level)?.label || item.level}
                      variant={item.score >= 70 ? 'success' : item.score >= 50 ? 'warning' : 'error'}
                    />
                    <Text style={[styles.evalDate, { color: colors.textSecondary }]}>
                      {formatDate(item.createdAt)}
                    </Text>
                  </View>
                </View>
                <Text style={[styles.evalComment, { color: colors.text }]}>{item.comment}</Text>
              </Card>
            )}
          />
        )}
      </View>

      <Modal visible={modalVisible} onClose={() => setModalVisible(false)} title="Değerlendirme Yap">
        <ScrollView style={{ maxHeight: 400 }}>
          <Input label="Puan (0-100)" value={score} onChangeText={setScore} keyboardType="number-pad" />

          <Text style={[styles.label, { color: colors.text }]}>Seviye</Text>
          <View style={styles.levelRow}>
            {EVALUATION_LEVELS.map((l) => (
              <Card
                key={l.value}
                onPress={() => setLevel(l.value)}
                style={[
                  styles.levelChip,
                  level === l.value && { borderColor: colors.secondary, borderWidth: 2 },
                ]}
              >
                <Text style={{ color: colors.text, fontSize: 13 }}>{l.label}</Text>
              </Card>
            ))}
          </View>

          <Input
            label="Yorum"
            placeholder="Öğrenci hakkında görüşleriniz..."
            value={comment}
            onChangeText={setComment}
            multiline
            numberOfLines={4}
          />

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
  studentFilter: { marginBottom: 12, maxHeight: 50 },
  filterChip: { paddingHorizontal: 14, paddingVertical: 8, marginRight: 8, marginBottom: 0 },
  evalHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 8 },
  scoreCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
  },
  scoreText: { fontSize: 16, fontWeight: '700' },
  evalInfo: { flex: 1, gap: 4 },
  evalDate: { fontSize: 11 },
  evalComment: { fontSize: 14, lineHeight: 20 },
  label: { fontSize: 14, fontWeight: '600', marginBottom: 8 },
  levelRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 },
  levelChip: { paddingHorizontal: 12, paddingVertical: 8, marginBottom: 0 },
});
