import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, Alert, ScrollView } from 'react-native';
import { collection, getDocs, query, where, doc, getDoc } from 'firebase/firestore';
import { db } from '../../src/firebase/config';
import { useTheme } from '../../src/theme/ThemeContext';
import { useAuthStore } from '../../src/store/authStore';
import { useNewEvaluationStore } from '../../src/store/newEvaluationStore';
import { COLLECTIONS } from '../../src/constants';
import { User, Class } from '../../src/types';
import { Card, Button, Input, Modal, Header, EmptyState, Loading, Badge } from '../../src/components';
import { getEvaluationColor, formatDate } from '../../src/utils/helpers';
import { useDrawer } from '../../src/context/DrawerContext';

interface StudentOption {
  id: string;
  name: string;
  classId: string;
}

interface ClassOption {
  id: string;
  name: string;
  schoolId: string;
}

type EvalMode = 'student' | 'class';

export default function TeacherEvaluationsScreen() {
  const { theme } = useTheme();
  const { colors } = theme;
  const { open: openDrawer } = useDrawer();
  const user = useAuthStore((s) => s.user);
  const { studentEvals, classEvals, loading, fetchStudentEvals, fetchClassEvals, saveStudentEval, saveClassEval } =
    useNewEvaluationStore();
  const [mode, setMode] = useState<EvalMode>('student');
  const [modalVisible, setModalVisible] = useState(false);
  const [students, setStudents] = useState<StudentOption[]>([]);
  const [classes, setClasses] = useState<ClassOption[]>([]);
  const [selectedStudent, setSelectedStudent] = useState('');
  const [selectedClass, setSelectedClass] = useState('');
  const [score, setScore] = useState('');
  const [comment, setComment] = useState('');

  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    if (!user) return;
    const classIds = user.classIds || (user.classId ? [user.classId] : []);

    const classList: ClassOption[] = [];
    const allStudents: StudentOption[] = [];

    for (const cid of classIds) {
      try {
        const classDoc = await getDoc(doc(db, COLLECTIONS.CLASSES, cid));
        if (classDoc.exists()) {
          const classData = classDoc.data() as Class;
          if (classData.type === 'akademik') {
            classList.push({ id: cid, name: classData.name, schoolId: classData.schoolId });
          }
        }

        const q = query(
          collection(db, COLLECTIONS.USERS),
          where('role', '==', 'student'),
          where('classIds', 'array-contains', cid)
        );
        const snap = await getDocs(q);
        for (const d of snap.docs) {
          const userData = d.data() as User;
          if (!allStudents.find((s) => s.id === d.id)) {
            allStudents.push({ id: d.id, name: userData.fullName, classId: cid });
          }
        }
      } catch {
        // silent
      }
    }

    setClasses(classList);
    setStudents(allStudents);

    if (allStudents.length > 0) {
      setSelectedStudent(allStudents[0].id);
      fetchStudentEvals({ studentId: allStudents[0].id, evaluatorId: user.id });
    }
    if (classList.length > 0) {
      setSelectedClass(classList[0].id);
      fetchClassEvals({ classId: classList[0].id, evaluatorId: user.id });
    }
  };

  const handleStudentSelect = (studentId: string) => {
    setSelectedStudent(studentId);
    if (user?.id) {
      fetchStudentEvals({ studentId, evaluatorId: user.id });
    }
  };

  const handleClassSelect = (classId: string) => {
    setSelectedClass(classId);
    if (user?.id) {
      fetchClassEvals({ classId, evaluatorId: user.id });
    }
  };

  const handleSave = async () => {
    if (!score || !comment) {
      Alert.alert('Hata', 'Puan ve yorum alanlarını doldurunuz');
      return;
    }
    const numScore = Number(score);
    if (numScore < 0 || numScore > 100) {
      Alert.alert('Hata', 'Puan 0-100 arasında olmalıdır');
      return;
    }

    try {
      if (mode === 'student') {
        if (!selectedStudent) { Alert.alert('Hata', 'Öğrenci seçiniz'); return; }
        const student = students.find((s) => s.id === selectedStudent);
        const cls = classes.find((c) => c.id === student?.classId) || classes[0];
        await saveStudentEval({
          studentId: selectedStudent,
          evaluatorId: user?.id || '',
          evaluatorRole: 'teacher',
          classId: student?.classId || '',
          classType: 'akademik',
          schoolId: cls?.schoolId || user?.schoolId || '',
          score: numScore,
          comment,
        });
      } else {
        if (!selectedClass) { Alert.alert('Hata', 'Sınıf seçiniz'); return; }
        const cls = classes.find((c) => c.id === selectedClass);
        await saveClassEval({
          classId: selectedClass,
          classType: 'akademik',
          evaluatorId: user?.id || '',
          evaluatorRole: 'teacher',
          schoolId: cls?.schoolId || user?.schoolId || '',
          score: numScore,
          comment,
        });
      }
      setModalVisible(false);
      setScore('');
      setComment('');
      Alert.alert('Basarili', 'Degerlendirme kaydedildi');
    } catch {
      Alert.alert('Hata', 'Kayit sirasinda hata olustu');
    }
  };

  const currentData = mode === 'student' ? studentEvals : classEvals;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header
        title="Degerlendirmeler"
        onMenu={openDrawer}
        rightAction={
          <Button title="+ Ekle" onPress={() => setModalVisible(true)} variant="secondary" style={styles.addBtn} />
        }
      />

      <View style={styles.content}>
        <View style={styles.modeRow}>
          <Card
            onPress={() => setMode('student')}
            style={[styles.modeChip, mode === 'student' && { borderColor: colors.secondary, borderWidth: 2 }]}
          >
            <Text style={{ color: colors.text, fontSize: 14 }}>Öğrenci Bazli</Text>
          </Card>
          <Card
            onPress={() => setMode('class')}
            style={[styles.modeChip, mode === 'class' && { borderColor: colors.secondary, borderWidth: 2 }]}
          >
            <Text style={{ color: colors.text, fontSize: 14 }}>Sinif Bazli</Text>
          </Card>
        </View>

        {mode === 'student' ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filter}>
            {students.map((s) => (
              <Card
                key={s.id}
                onPress={() => handleStudentSelect(s.id)}
                style={[styles.filterChip, selectedStudent === s.id && { borderColor: colors.secondary, borderWidth: 2 }]}
              >
                <Text style={{ color: colors.text, fontSize: 13 }}>{s.name}</Text>
              </Card>
            ))}
          </ScrollView>
        ) : (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filter}>
            {classes.map((c) => (
              <Card
                key={c.id}
                onPress={() => handleClassSelect(c.id)}
                style={[styles.filterChip, selectedClass === c.id && { borderColor: colors.secondary, borderWidth: 2 }]}
              >
                <Text style={{ color: colors.text, fontSize: 13 }}>{c.name}</Text>
              </Card>
            ))}
          </ScrollView>
        )}

        {loading ? (
          <Loading />
        ) : currentData.length === 0 ? (
          <EmptyState icon="⭐" title="Degerlendirme Yok" description="Henuz degerlendirme yapmadiniz." />
        ) : (
          <FlatList
            data={currentData}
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
                    <Text style={[styles.scoreText, { color: getEvaluationColor(item.score) }]}>{item.score}</Text>
                  </View>
                  <View style={styles.evalInfo}>
                    <Badge
                      label={item.score >= 85 ? 'Mukemmel' : item.score >= 70 ? 'Iyi' : item.score >= 50 ? 'Orta' : 'Zayif'}
                      variant={item.score >= 70 ? 'success' : item.score >= 50 ? 'warning' : 'error'}
                    />
                    <Text style={[styles.evalDate, { color: colors.textSecondary }]}>{formatDate(item.createdAt)}</Text>
                  </View>
                </View>
                <Text style={[styles.evalComment, { color: colors.text }]}>{item.comment}</Text>
              </Card>
            )}
          />
        )}
      </View>

      <Modal visible={modalVisible} onClose={() => setModalVisible(false)} title="Degerlendirme Yap">
        <ScrollView style={{ maxHeight: 400 }}>
          <View style={styles.modeRow}>
            <Card
              onPress={() => setMode('student')}
              style={[styles.modeChip, mode === 'student' && { borderColor: colors.secondary, borderWidth: 2 }]}
            >
              <Text style={{ color: colors.text, fontSize: 13 }}>Öğrenci</Text>
            </Card>
            <Card
              onPress={() => setMode('class')}
              style={[styles.modeChip, mode === 'class' && { borderColor: colors.secondary, borderWidth: 2 }]}
            >
              <Text style={{ color: colors.text, fontSize: 13 }}>Sinif</Text>
            </Card>
          </View>

          {mode === 'student' ? (
            <>
              <Text style={[styles.label, { color: colors.text }]}>Öğrenci Secin</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filter}>
                {students.map((s) => (
                  <Card
                    key={s.id}
                    onPress={() => setSelectedStudent(s.id)}
                    style={[styles.filterChip, selectedStudent === s.id && { borderColor: colors.secondary, borderWidth: 2 }]}
                  >
                    <Text style={{ color: colors.text, fontSize: 13 }}>{s.name}</Text>
                  </Card>
                ))}
              </ScrollView>
            </>
          ) : (
            <>
              <Text style={[styles.label, { color: colors.text }]}>Sinif Secin</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filter}>
                {classes.map((c) => (
                  <Card
                    key={c.id}
                    onPress={() => setSelectedClass(c.id)}
                    style={[styles.filterChip, selectedClass === c.id && { borderColor: colors.secondary, borderWidth: 2 }]}
                  >
                    <Text style={{ color: colors.text, fontSize: 13 }}>{c.name}</Text>
                  </Card>
                ))}
              </ScrollView>
            </>
          )}

          <Input label="Puan (0-100)" value={score} onChangeText={setScore} keyboardType="number-pad" />
          <Input
            label="Yorum"
            placeholder="Degerlendirme yorumunuz..."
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
  modeRow: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  modeChip: { flex: 1, paddingVertical: 10, alignItems: 'center' },
  filter: { marginBottom: 12, maxHeight: 50 },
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
});
