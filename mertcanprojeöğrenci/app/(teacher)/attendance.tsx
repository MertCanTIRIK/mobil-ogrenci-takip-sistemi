import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, Alert, ScrollView, TouchableOpacity } from 'react-native';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../../src/firebase/config';
import { useTheme } from '../../src/theme/ThemeContext';
import { useAuthStore } from '../../src/store/authStore';
import { useAttendanceStore } from '../../src/store/attendanceStore';
import { COLLECTIONS, ATTENDANCE_STATUSES } from '../../src/constants';
import { Class, Student, User, AttendanceStatus } from '../../src/types';
import { Card, Header, EmptyState, Loading } from '../../src/components';
import { useDrawer } from '../../src/context/DrawerContext';

interface StudentWithName {
  id: string;
  name: string;
}

export default function TeacherAttendanceScreen() {
  const { theme } = useTheme();
  const { colors } = theme;
  const { open: openDrawer } = useDrawer();
  const user = useAuthStore((s) => s.user);
  const { records, loading, fetchAttendance, saveAttendance } = useAttendanceStore();
  const [classes, setClasses] = useState<Class[]>([]);
  const [selectedClass, setSelectedClass] = useState<string>('');
  const [students, setStudents] = useState<StudentWithName[]>([]);
  const [todayStr] = useState(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  });

  useEffect(() => {
    fetchClasses();
  }, []);

  const fetchClasses = async () => {
    if (!user) return;
    try {
      const q = query(
        collection(db, COLLECTIONS.CLASSES),
        where('schoolId', '==', user.schoolId)
      );
      const snap = await getDocs(q);
      const list = snap.docs
        .map((d) => ({ id: d.id, ...d.data() } as Class))
        .filter((c) => c.type === 'school');
      setClasses(list);
      if (list.length > 0) {
        setSelectedClass(list[0].id);
        loadClassStudents(list[0].id);
        fetchAttendance(list[0].id, todayStr);
      }
    } catch {
      // silent
    }
  };

  const loadClassStudents = async (classId: string) => {
    try {
      const q = query(
        collection(db, COLLECTIONS.STUDENTS),
        where('classId', '==', classId)
      );
      const snap = await getDocs(q);
      const list: StudentWithName[] = [];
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
    } catch {
      // silent
    }
  };

  const handleClassSelect = (classId: string) => {
    setSelectedClass(classId);
    loadClassStudents(classId);
    fetchAttendance(classId, todayStr);
  };

  const handleAttendance = async (studentId: string, status: AttendanceStatus) => {
    if (!user) return;
    try {
      await saveAttendance(selectedClass, todayStr, studentId, status, user.id);
    } catch {
      Alert.alert('Hata', 'Yoklama kaydedilemedi');
    }
  };

  const getStudentStatus = (studentId: string): AttendanceStatus | null => {
    const record = records.find((r) => r.studentId === studentId);
    return record ? record.status : null;
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header title="Yoklama" subtitle={todayStr} onMenu={openDrawer} />

      <View style={styles.content}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.classFilter}>
          {classes.map((c) => (
            <Card
              key={c.id}
              onPress={() => handleClassSelect(c.id)}
              style={[
                styles.classChip,
                selectedClass === c.id && { borderColor: colors.secondary, borderWidth: 2 },
              ]}
            >
              <Text style={{ color: colors.text, fontSize: 13 }}>{c.name}</Text>
            </Card>
          ))}
        </ScrollView>

        {loading ? (
          <Loading />
        ) : students.length === 0 ? (
          <EmptyState icon="📋" title="Öğrenci Yok" description="Bu sınıfta öğrenci bulunmuyor." />
        ) : (
          <FlatList
            data={students}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => {
              const currentStatus = getStudentStatus(item.id);
              return (
                <Card>
                  <Text style={[styles.studentName, { color: colors.text }]}>{item.name}</Text>
                  <View style={styles.statusRow}>
                    {ATTENDANCE_STATUSES.map((s) => (
                      <TouchableOpacity
                        key={s.value}
                        onPress={() => handleAttendance(item.id, s.value as AttendanceStatus)}
                        style={[
                          styles.statusBtn,
                          { borderColor: s.color },
                          currentStatus === s.value && { backgroundColor: s.color },
                        ]}
                      >
                        <Text
                          style={[
                            styles.statusText,
                            { color: currentStatus === s.value ? '#FFF' : s.color },
                          ]}
                        >
                          {s.label}
                        </Text>
                      </TouchableOpacity>
                    ))}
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
  classFilter: { marginBottom: 12, maxHeight: 50 },
  classChip: { paddingHorizontal: 14, paddingVertical: 8, marginRight: 8, marginBottom: 0 },
  studentName: { fontSize: 16, fontWeight: '600', marginBottom: 8 },
  statusRow: { flexDirection: 'row', gap: 6 },
  statusBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 2,
    alignItems: 'center',
  },
  statusText: { fontSize: 12, fontWeight: '700' },
});
