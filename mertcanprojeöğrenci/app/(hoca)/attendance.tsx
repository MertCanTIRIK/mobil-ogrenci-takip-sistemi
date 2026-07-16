import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, Alert, ScrollView, TouchableOpacity } from 'react-native';
import { collection, getDocs, query, where, doc, getDoc } from 'firebase/firestore';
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

export default function HocaAttendanceScreen() {
  const { theme } = useTheme();
  const { colors } = theme;
  const { open: openDrawer } = useDrawer();
  const user = useAuthStore((s) => s.user);
  const { records, loading, fetchAttendance, saveAttendance } = useAttendanceStore();
  const [className, setClassName] = useState('');
  const [students, setStudents] = useState<StudentWithName[]>([]);
  const [todayStr] = useState(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  });

  useEffect(() => {
    loadOwnClass();
  }, []);

  const loadOwnClass = async () => {
    if (!user?.classId) return;
    try {
      // Kendi sınıf bilgisini getir
      const classDoc = await getDoc(doc(db, COLLECTIONS.CLASSES, user.classId));
      if (classDoc.exists()) {
        const classData = classDoc.data() as Class;
        setClassName(classData.name);
      }

      // Kendi sınıfındaki öğrencileri getir
      loadClassStudents(user.classId);
      fetchAttendance(user.classId, todayStr);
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

  const handleAttendance = async (studentId: string, status: AttendanceStatus) => {
    if (!user?.classId) return;
    try {
      await saveAttendance(user.classId, todayStr, studentId, status, user.id);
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
      <Header
        title="Yoklama"
        subtitle={className ? `🕌 ${className} - ${todayStr}` : todayStr}
        onMenu={openDrawer}
      />

      <View style={styles.content}>
        {loading ? (
          <Loading />
        ) : students.length === 0 ? (
          <EmptyState icon="📋" title="Öğrenci Yok" description="Sınıfınızda öğrenci bulunmuyor." />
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
