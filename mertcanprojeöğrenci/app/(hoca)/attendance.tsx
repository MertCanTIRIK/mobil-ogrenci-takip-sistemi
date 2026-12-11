import React, { useEffect, useState, useMemo } from 'react';
import { View, Text, StyleSheet, FlatList, Alert, ScrollView, TouchableOpacity } from 'react-native';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../../src/firebase/config';
import { useTheme } from '../../src/theme/ThemeContext';
import { useAuthStore } from '../../src/store/authStore';
import { useAttendanceStore } from '../../src/store/attendanceStore';
import { COLLECTIONS, ATTENDANCE_STATUSES, YOKLAMA_TYPES } from '../../src/constants';
import { User, AttendanceStatus } from '../../src/types';
import { Card, Header, EmptyState, Loading } from '../../src/components';
import { useDrawer } from '../../src/context/DrawerContext';

const GUN_ISIMLERI = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];

function formatDate(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export default function HocaAttendanceScreen() {
  const { theme } = useTheme();
  const { colors } = theme;
  const { open: openDrawer } = useDrawer();
  const user = useAuthStore((s) => s.user);
  const { records, loading, fetchAttendance, saveAttendance } = useAttendanceStore();

  const [selectedDate, setSelectedDate] = useState(() => new Date());
  const [selectedType, setSelectedType] = useState<string>('sabah');
  const [students, setStudents] = useState<{ id: string; name: string }[]>([]);
  const [loadingStudents, setLoadingStudents] = useState(true);

  const dateStr = formatDate(selectedDate);
  const dayOfWeek = selectedDate.getDay();
  const dayName = GUN_ISIMLERI[dayOfWeek];
  const isWedOrThu = dayOfWeek === 3 || dayOfWeek === 4;

  const visibleTypes = useMemo(() => {
    return YOKLAMA_TYPES.filter((t) => {
      if (t.value === 'ihlas') return isWedOrThu;
      return true;
    });
  }, [isWedOrThu]);

  useEffect(() => {
    loadStudents();
  }, []);

  useEffect(() => {
    if (user?.schoolId) {
      fetchAttendance(user.schoolId, dateStr, selectedType);
    }
  }, [dateStr, selectedType]);

  const loadStudents = async () => {
    if (!user?.schoolId) return;
    setLoadingStudents(true);
    try {
      const snap = await getDocs(
        query(
          collection(db, COLLECTIONS.USERS),
          where('role', '==', 'student'),
          where('schoolId', '==', user.schoolId)
        )
      );
      const list = snap.docs
        .map((d) => ({ id: d.id, name: (d.data() as User).fullName }))
        .sort((a, b) => a.name.localeCompare(b.name, 'tr'));
      setStudents(list);
    } catch {
      // silent
    } finally {
      setLoadingStudents(false);
    }
  };

  const changeDate = (offset: number) => {
    const d = new Date(selectedDate);
    d.setDate(d.getDate() + offset);
    setSelectedDate(d);
    if (!isWedOrThu && selectedType === 'ihlas') {
      setSelectedType('sabah');
    }
  };

  const handleAttendance = async (studentId: string, status: AttendanceStatus) => {
    if (!user?.schoolId) return;
    try {
      await saveAttendance(user.schoolId, dateStr, studentId, status, user.id, selectedType);
    } catch {
      Alert.alert('Hata', 'Yoklama kaydedilemedi');
    }
  };

  const getStudentStatus = (studentId: string): AttendanceStatus | null => {
    const record = records.find((r) => r.studentId === studentId && r.yoklamaType === selectedType);
    return record ? record.status : null;
  };

  const selectedTypeLabel = YOKLAMA_TYPES.find((t) => t.value === selectedType)?.label || '';

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header title="Yoklama" subtitle={`${selectedTypeLabel} · ${dayName}`} onMenu={openDrawer} />

      {/* Date Selector */}
      <View style={[styles.dateRow, { borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => changeDate(-1)} style={styles.dateBtn}>
          <Text style={[styles.dateArrow, { color: colors.secondary }]}>‹</Text>
        </TouchableOpacity>
        <Text style={[styles.dateText, { color: colors.text }]}>{dateStr} - {dayName}</Text>
        <TouchableOpacity onPress={() => changeDate(1)} style={styles.dateBtn}>
          <Text style={[styles.dateArrow, { color: colors.secondary }]}>›</Text>
        </TouchableOpacity>
      </View>

      {/* Yoklama Type Selector */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.typeRow}>
        {visibleTypes.map((t) => (
          <TouchableOpacity
            key={t.value}
            onPress={() => setSelectedType(t.value)}
            style={[
              styles.typeChip,
              {
                backgroundColor: selectedType === t.value ? colors.secondary : colors.card,
                borderColor: selectedType === t.value ? colors.secondary : colors.border,
              },
            ]}
          >
            <Text style={{ color: selectedType === t.value ? '#FFF' : colors.text, fontSize: 13 }}>
              {t.icon} {t.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Students List */}
      <View style={styles.content}>
        {loadingStudents || loading ? (
          <Loading />
        ) : students.length === 0 ? (
          <EmptyState icon="📋" title="Öğrenci Yok" description="Bu kurumda öğrenci bulunmuyor." />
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
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  dateBtn: { padding: 8 },
  dateArrow: { fontSize: 28, fontWeight: '700' },
  dateText: { fontSize: 15, fontWeight: '600' },
  typeRow: { paddingHorizontal: 16, paddingVertical: 10, maxHeight: 54 },
  typeChip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    marginRight: 8,
  },
  studentName: { fontSize: 16, fontWeight: '600', marginBottom: 8 },
  statusRow: { flexDirection: 'row', gap: 6 },
  statusBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 2,
    alignItems: 'center',
  },
  statusText: { fontSize: 11, fontWeight: '700' },
});
