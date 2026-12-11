import React, { useEffect, useState, useMemo } from 'react';
import { View, Text, StyleSheet, FlatList, Alert, ScrollView, TouchableOpacity } from 'react-native';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../../src/firebase/config';
import { useTheme } from '../../src/theme/ThemeContext';
import { useAuthStore } from '../../src/store/authStore';
import { useAttendanceStore } from '../../src/store/attendanceStore';
import { useSchoolStore } from '../../src/store/schoolStore';
import { COLLECTIONS, ATTENDANCE_STATUSES, YOKLAMA_TYPES } from '../../src/constants';
import { User, AttendanceStatus } from '../../src/types';
import { Card, Header, EmptyState, Loading } from '../../src/components';
import { useDrawer } from '../../src/context/DrawerContext';

const GUN_ISIMLERI = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];

function formatDate(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export default function AdminAttendanceScreen() {
  const { theme } = useTheme();
  const { colors } = theme;
  const { open: openDrawer } = useDrawer();
  const user = useAuthStore((s) => s.user);
  const { records, loading, fetchAttendance, saveAttendance } = useAttendanceStore();
  const { schools, fetchSchools } = useSchoolStore();

  const [selectedSchoolId, setSelectedSchoolId] = useState('');
  const [selectedDate, setSelectedDate] = useState(() => new Date());
  const [selectedType, setSelectedType] = useState<string>('sabah');
  const [students, setStudents] = useState<{ id: string; name: string }[]>([]);
  const [loadingStudents, setLoadingStudents] = useState(false);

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
    fetchSchools();
  }, []);

  useEffect(() => {
    if (selectedSchoolId) {
      loadStudents(selectedSchoolId);
      fetchAttendance(selectedSchoolId, dateStr, selectedType);
    }
  }, [selectedSchoolId, dateStr, selectedType]);

  const loadStudents = async (schoolId: string) => {
    setLoadingStudents(true);
    try {
      const snap = await getDocs(
        query(
          collection(db, COLLECTIONS.USERS),
          where('role', '==', 'student'),
          where('schoolId', '==', schoolId)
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
    if (!selectedSchoolId || !user) return;
    try {
      await saveAttendance(selectedSchoolId, dateStr, studentId, status, user.id, selectedType);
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
      <Header title="Yoklama" subtitle={selectedSchoolId ? `${selectedTypeLabel} · ${dayName}` : 'Kurum seçiniz'} onMenu={openDrawer} />

      {/* School Selector */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.schoolRow}>
        {schools.map((s) => (
          <TouchableOpacity
            key={s.id}
            onPress={() => setSelectedSchoolId(s.id)}
            style={[
              styles.schoolChip,
              {
                backgroundColor: selectedSchoolId === s.id ? colors.secondary : colors.card,
                borderColor: selectedSchoolId === s.id ? colors.secondary : colors.border,
              },
            ]}
          >
            <Text style={{ color: selectedSchoolId === s.id ? '#FFF' : colors.text, fontSize: 13 }}>
              🏠 {s.name}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {selectedSchoolId ? (
        <>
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

          {/* Students */}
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
        </>
      ) : (
        <View style={styles.content}>
          <EmptyState icon="🏠" title="Kurum Seçiniz" description="Yoklama almak için yukarıdan bir kurum seçin." />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { flex: 1, padding: 16 },
  schoolRow: { paddingHorizontal: 16, paddingVertical: 10, maxHeight: 54 },
  schoolChip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    marginRight: 8,
  },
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
