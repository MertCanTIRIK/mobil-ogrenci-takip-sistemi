import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  RefreshControl,
  TouchableOpacity,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  collection,
  getDocs,
  query,
  where,
  doc,
  getDoc,
  updateDoc,
  arrayUnion,
  arrayRemove,
} from 'firebase/firestore';
import { db } from '../../src/firebase/config';
import { useTheme } from '../../src/theme/ThemeContext';
import { COLLECTIONS } from '../../src/constants';
import { Student, User, Class } from '../../src/types';
import {
  Card,
  Button,
  Modal,
  Header,
  EmptyState,
  Loading,
  Avatar,
  Badge,
} from '../../src/components';

interface StudentWithUser {
  studentId: string;
  userId: string;
  fullName: string;
  email: string;
  profilePhoto: string;
}

interface TeacherInfo {
  userId: string;
  fullName: string;
  email: string;
  profilePhoto: string;
}

interface AvailableUser {
  id: string;
  fullName: string;
  email: string;
}

export default function ClassDetailScreen() {
  const { theme } = useTheme();
  const { colors } = theme;
  const router = useRouter();
  const params = useLocalSearchParams<{
    classId: string;
    className: string;
    schoolId: string;
  }>();

  const [classType, setClassType] = useState<string>('akademik');
  const [students, setStudents] = useState<StudentWithUser[]>([]);
  const [teachers, setTeachers] = useState<TeacherInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [studentModalVisible, setStudentModalVisible] = useState(false);
  const [teacherModalVisible, setTeacherModalVisible] = useState(false);
  const [availableStudents, setAvailableStudents] = useState<AvailableUser[]>([]);
  const [availableTeachers, setAvailableTeachers] = useState<AvailableUser[]>([]);
  const [modalLoading, setModalLoading] = useState(false);

  const isAkademik = classType === 'akademik';
  const teacherRole = isAkademik ? 'teacher' : 'hoca';
  const teacherLabel = isAkademik ? 'Öğretmen' : 'Hoca';

  const fetchData = useCallback(async () => {
    if (!params.classId) return;
    try {
      // Sınıf tipini al
      const classDoc = await getDoc(doc(db, COLLECTIONS.CLASSES, params.classId));
      if (classDoc.exists()) {
        const classData = classDoc.data() as Class;
        setClassType(classData.type || 'akademik');
      }

      // Sınıftaki öğrencileri getir
      const studentsSnap = await getDocs(
        query(collection(db, COLLECTIONS.STUDENTS), where('classId', '==', params.classId))
      );

      // classIds array'inde olan öğrencileri de getir
      const studentsSnap2 = await getDocs(collection(db, COLLECTIONS.STUDENTS));
      const allStudentDocs = [...studentsSnap.docs];
      for (const d of studentsSnap2.docs) {
        const data = d.data();
        if (data.classIds && Array.isArray(data.classIds) && data.classIds.includes(params.classId)) {
          if (!allStudentDocs.find((existing) => existing.id === d.id)) {
            allStudentDocs.push(d);
          }
        }
      }

      const studentList: StudentWithUser[] = [];
      for (const d of allStudentDocs) {
        const studentData = d.data() as Student;
        const userDoc = await getDoc(doc(db, COLLECTIONS.USERS, studentData.userId));
        if (userDoc.exists()) {
          const userData = userDoc.data() as User;
          studentList.push({
            studentId: d.id,
            userId: studentData.userId,
            fullName: userData.fullName,
            email: userData.email,
            profilePhoto: userData.profilePhoto,
          });
        }
      }
      setStudents(studentList);

      // Sınıftaki öğretmen/hocaları getir (classIds array üzerinden)
      const role = classDoc.exists() && (classDoc.data() as Class).type === 'dini' ? 'hoca' : 'teacher';
      const usersSnap = await getDocs(
        query(collection(db, COLLECTIONS.USERS), where('role', '==', role))
      );

      const teacherList: TeacherInfo[] = [];
      for (const d of usersSnap.docs) {
        const userData = d.data() as User;
        const userClassIds = userData.classIds || (userData.classId ? [userData.classId] : []);
        if (userClassIds.includes(params.classId)) {
          teacherList.push({
            userId: d.id,
            fullName: userData.fullName,
            email: userData.email,
            profilePhoto: userData.profilePhoto,
          });
        }
      }
      setTeachers(teacherList);
    } catch {
      // silent
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [params.classId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const fetchAvailableStudents = async () => {
    setModalLoading(true);
    try {
      const usersSnap = await getDocs(
        query(collection(db, COLLECTIONS.USERS), where('role', '==', 'student'))
      );
      const currentStudentIds = students.map((s) => s.userId);
      const available: AvailableUser[] = [];
      for (const d of usersSnap.docs) {
        if (!currentStudentIds.includes(d.id)) {
          const userData = d.data() as User;
          available.push({ id: d.id, fullName: userData.fullName, email: userData.email });
        }
      }
      setAvailableStudents(available);
    } catch {
      Alert.alert('Hata', 'Öğrenciler yüklenemedi');
    } finally {
      setModalLoading(false);
    }
  };

  const fetchAvailableTeachers = async () => {
    setModalLoading(true);
    try {
      const usersSnap = await getDocs(
        query(collection(db, COLLECTIONS.USERS), where('role', '==', teacherRole))
      );
      const currentTeacherIds = teachers.map((t) => t.userId);
      const available: AvailableUser[] = [];
      for (const d of usersSnap.docs) {
        if (!currentTeacherIds.includes(d.id)) {
          const userData = d.data() as User;
          available.push({ id: d.id, fullName: userData.fullName, email: userData.email });
        }
      }
      setAvailableTeachers(available);
    } catch {
      Alert.alert('Hata', `${teacherLabel}lar yüklenemedi`);
    } finally {
      setModalLoading(false);
    }
  };

  const addStudentToClass = async (userId: string) => {
    try {
      await updateDoc(doc(db, COLLECTIONS.STUDENTS, userId), {
        classIds: arrayUnion(params.classId),
      });
      await updateDoc(doc(db, COLLECTIONS.USERS, userId), {
        classIds: arrayUnion(params.classId),
        schoolIds: arrayUnion(params.schoolId),
      });
      setStudentModalVisible(false);
      Alert.alert('Başarılı', 'Öğrenci sınıfa eklendi');
      fetchData();
    } catch {
      Alert.alert('Hata', 'Öğrenci eklenemedi');
    }
  };

  const addTeacherToClass = async (userId: string) => {
    try {
      await updateDoc(doc(db, COLLECTIONS.USERS, userId), {
        classIds: arrayUnion(params.classId),
        schoolIds: arrayUnion(params.schoolId),
      });
      setTeacherModalVisible(false);
      Alert.alert('Başarılı', `${teacherLabel} sınıfa eklendi`);
      fetchData();
    } catch {
      Alert.alert('Hata', `${teacherLabel} eklenemedi`);
    }
  };

  const removeStudent = (student: StudentWithUser) => {
    Alert.alert(
      'Öğrenci Çıkar',
      `"${student.fullName}" öğrencisini bu sınıftan çıkarmak istiyor musunuz?`,
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Çıkar',
          style: 'destructive',
          onPress: async () => {
            try {
              await updateDoc(doc(db, COLLECTIONS.STUDENTS, student.studentId), {
                classIds: arrayRemove(params.classId),
              });
              await updateDoc(doc(db, COLLECTIONS.USERS, student.userId), {
                classIds: arrayRemove(params.classId),
              });
              fetchData();
            } catch {
              Alert.alert('Hata', 'Öğrenci çıkarılamadı');
            }
          },
        },
      ]
    );
  };

  const removeTeacher = (teacher: TeacherInfo) => {
    Alert.alert(
      `${teacherLabel} Çıkar`,
      `"${teacher.fullName}" ${teacherLabel.toLowerCase()}sını bu sınıftan çıkarmak istiyor musunuz?`,
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Çıkar',
          style: 'destructive',
          onPress: async () => {
            try {
              await updateDoc(doc(db, COLLECTIONS.USERS, teacher.userId), {
                classIds: arrayRemove(params.classId),
              });
              fetchData();
            } catch {
              Alert.alert('Hata', `${teacherLabel} çıkarılamadı`);
            }
          },
        },
      ]
    );
  };

  if (loading) return <Loading message="Sınıf bilgileri yükleniyor..." />;

  const typeBadge = isAkademik ? '📚 Akademik' : '🕌 Dini';

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header
        title={params.className || 'Sınıf Detay'}
        subtitle={`${typeBadge} · ${students.length} öğrenci · ${teachers.length} ${teacherLabel.toLowerCase()}`}
        onBack={() => router.back()}
      />

      <ScrollView
        style={styles.scroll}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchData(); }} />
        }
      >
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              {isAkademik ? '👩‍🏫' : '🕌'} {teacherLabel}lar ({teachers.length})
            </Text>
            <Button
              title={`+ ${teacherLabel} Ekle`}
              onPress={() => { fetchAvailableTeachers(); setTeacherModalVisible(true); }}
              variant="secondary"
              style={styles.sectionBtn}
            />
          </View>

          {teachers.length === 0 ? (
            <Card>
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                Bu sınıfa henüz {teacherLabel.toLowerCase()} atanmamış
              </Text>
            </Card>
          ) : (
            teachers.map((t) => (
              <Card key={t.userId}>
                <View style={styles.personRow}>
                  <Avatar name={t.fullName} uri={t.profilePhoto} size={40} />
                  <View style={styles.personInfo}>
                    <Text style={[styles.personName, { color: colors.text }]}>{t.fullName}</Text>
                    <Text style={[styles.personEmail, { color: colors.textSecondary }]}>{t.email}</Text>
                  </View>
                  <TouchableOpacity onPress={() => removeTeacher(t)} style={styles.removeBtn}>
                    <Text style={{ fontSize: 16 }}>✕</Text>
                  </TouchableOpacity>
                </View>
              </Card>
            ))
          )}
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              👨‍🎓 Öğrenciler ({students.length})
            </Text>
            <Button
              title="+ Öğrenci Ekle"
              onPress={() => { fetchAvailableStudents(); setStudentModalVisible(true); }}
              variant="secondary"
              style={styles.sectionBtn}
            />
          </View>

          {students.length === 0 ? (
            <Card>
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                Bu sınıfta henüz öğrenci yok
              </Text>
            </Card>
          ) : (
            students.map((s) => (
              <Card key={s.userId}>
                <View style={styles.personRow}>
                  <Avatar name={s.fullName} uri={s.profilePhoto} size={40} />
                  <View style={styles.personInfo}>
                    <Text style={[styles.personName, { color: colors.text }]}>{s.fullName}</Text>
                    <Text style={[styles.personEmail, { color: colors.textSecondary }]}>{s.email}</Text>
                  </View>
                  <TouchableOpacity onPress={() => removeStudent(s)} style={styles.removeBtn}>
                    <Text style={{ fontSize: 16 }}>✕</Text>
                  </TouchableOpacity>
                </View>
              </Card>
            ))
          )}
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>

      <Modal visible={studentModalVisible} onClose={() => setStudentModalVisible(false)} title="Öğrenci Ekle">
        {modalLoading ? (
          <Loading />
        ) : availableStudents.length === 0 ? (
          <Text style={[styles.emptyText, { color: colors.textSecondary, paddingVertical: 20 }]}>
            Eklenebilecek öğrenci bulunamadı
          </Text>
        ) : (
          <ScrollView style={{ maxHeight: 300 }}>
            {availableStudents.map((s) => (
              <TouchableOpacity
                key={s.id}
                style={[styles.availableItem, { borderBottomColor: colors.border }]}
                onPress={() => addStudentToClass(s.id)}
              >
                <View style={styles.availableInfo}>
                  <Text style={[styles.availableName, { color: colors.text }]}>{s.fullName}</Text>
                  <Text style={[styles.availableEmail, { color: colors.textSecondary }]}>{s.email}</Text>
                </View>
                <Text style={[styles.addIcon, { color: colors.secondary }]}>+</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}
      </Modal>

      <Modal visible={teacherModalVisible} onClose={() => setTeacherModalVisible(false)} title={`${teacherLabel} Ekle`}>
        {modalLoading ? (
          <Loading />
        ) : availableTeachers.length === 0 ? (
          <Text style={[styles.emptyText, { color: colors.textSecondary, paddingVertical: 20 }]}>
            Eklenebilecek {teacherLabel.toLowerCase()} bulunamadı
          </Text>
        ) : (
          <ScrollView style={{ maxHeight: 300 }}>
            {availableTeachers.map((t) => (
              <TouchableOpacity
                key={t.id}
                style={[styles.availableItem, { borderBottomColor: colors.border }]}
                onPress={() => addTeacherToClass(t.id)}
              >
                <View style={styles.availableInfo}>
                  <Text style={[styles.availableName, { color: colors.text }]}>{t.fullName}</Text>
                  <Text style={[styles.availableEmail, { color: colors.textSecondary }]}>{t.email}</Text>
                </View>
                <Text style={[styles.addIcon, { color: colors.secondary }]}>+</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { flex: 1 },
  section: { padding: 16, paddingBottom: 0 },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: { fontSize: 18, fontWeight: '700' },
  sectionBtn: { paddingVertical: 6, paddingHorizontal: 12 },
  emptyText: { textAlign: 'center', fontSize: 14 },
  personRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  personInfo: { flex: 1 },
  personName: { fontSize: 15, fontWeight: '600' },
  personEmail: { fontSize: 12, marginTop: 2 },
  removeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FEE2E2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  availableItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  availableInfo: { flex: 1 },
  availableName: { fontSize: 15, fontWeight: '600' },
  availableEmail: { fontSize: 12, marginTop: 2 },
  addIcon: { fontSize: 28, fontWeight: '700' },
});
