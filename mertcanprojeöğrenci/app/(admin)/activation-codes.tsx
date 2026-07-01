import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, Alert, Share } from 'react-native';
import {
  collection,
  addDoc,
  getDocs,
  query,
  Timestamp,
} from 'firebase/firestore';
import { db } from '../../src/firebase/config';
import { useTheme } from '../../src/theme/ThemeContext';
import { COLLECTIONS } from '../../src/constants';
import { ActivationCode, UserRole } from '../../src/types';
import { generateActivationCode, formatDate } from '../../src/utils/helpers';
import { Card, Button, Modal, Header, EmptyState, Loading, Badge } from '../../src/components';

export default function ActivationCodesScreen() {
  const { theme } = useTheme();
  const { colors } = theme;
  const [codes, setCodes] = useState<ActivationCode[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedRole, setSelectedRole] = useState<Exclude<UserRole, 'admin'>>('student');

  const fetchCodes = async () => {
    try {
      const q = query(collection(db, COLLECTIONS.ACTIVATION_CODES));
      const snap = await getDocs(q);
      const allCodes = snap.docs
        .map((d) => ({ id: d.id, ...d.data() } as ActivationCode))
        .sort((a, b) => {
          const aTime = a.createdAt?.toMillis?.() ?? 0;
          const bTime = b.createdAt?.toMillis?.() ?? 0;
          return bTime - aTime;
        });
      setCodes(allCodes);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCodes();
  }, []);

  const handleGenerate = async () => {
    try {
      const code = generateActivationCode(selectedRole);
      const expireDate = new Date();
      expireDate.setDate(expireDate.getDate() + 30);

      await addDoc(collection(db, COLLECTIONS.ACTIVATION_CODES), {
        code,
        role: selectedRole,
        schoolId: '',
        classId: '',
        used: false,
        expireDate: Timestamp.fromDate(expireDate),
        createdAt: Timestamp.now(),
      });

      setModalVisible(false);
      fetchCodes();
      Alert.alert('Kod Oluşturuldu', `Aktivasyon kodu: ${code}`, [
        { text: 'Paylaş', onPress: () => Share.share({ message: `Aktivasyon kodunuz: ${code}` }) },
        { text: 'Tamam' },
      ]);
    } catch {
      Alert.alert('Hata', 'Kod oluşturulamadı');
    }
  };

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'student': return <Badge label="Öğrenci" variant="info" />;
      case 'teacher': return <Badge label="Öğretmen" variant="success" />;
      case 'hoca': return <Badge label="Hoca" variant="success" />;
      case 'parent': return <Badge label="Veli" variant="warning" />;
      default: return null;
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header
        title="Aktivasyon Kodları"
        subtitle={`${codes.length} kod`}
        rightAction={
          <Button title="+ Oluştur" onPress={() => setModalVisible(true)} variant="secondary" style={styles.addBtn} />
        }
      />

      <View style={styles.content}>
        {loading ? (
          <Loading />
        ) : codes.length === 0 ? (
          <EmptyState icon="🔑" title="Kod Bulunamadı" description="Henüz aktivasyon kodu oluşturulmamış." />
        ) : (
          <FlatList
            data={codes}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <Card>
                <View style={styles.row}>
                  <View style={styles.info}>
                    <Text style={[styles.code, { color: colors.text }]}>{item.code}</Text>
                    <Text style={[styles.date, { color: colors.textSecondary }]}>
                      Son: {formatDate(item.expireDate)}
                    </Text>
                  </View>
                  <View style={styles.badges}>
                    {getRoleBadge(item.role)}
                    <Badge
                      label={item.used ? 'Kullanıldı' : 'Aktif'}
                      variant={item.used ? 'error' : 'success'}
                    />
                  </View>
                </View>
              </Card>
            )}
          />
        )}
      </View>

      <Modal visible={modalVisible} onClose={() => setModalVisible(false)} title="Kod Oluştur">
        <Text style={[styles.label, { color: colors.text }]}>Rol Seçin</Text>
        {(['student', 'teacher', 'hoca', 'parent'] as const).map((role) => (
          <Card
            key={role}
            onPress={() => setSelectedRole(role)}
            style={[
              styles.roleCard,
              selectedRole === role && { borderColor: colors.secondary, borderWidth: 2 },
            ]}
          >
            <Text style={[styles.roleText, { color: colors.text }]}>
              {role === 'student' ? '👨‍🎓 Öğrenci' : role === 'teacher' ? '👩‍🏫 Öğretmen' : role === 'hoca' ? '🕌 Hoca' : '👨‍👩‍👧 Veli'}
            </Text>
          </Card>
        ))}
        <Button title="Kod Oluştur" onPress={handleGenerate} variant="secondary" style={{ marginTop: 8 }} />
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { flex: 1, padding: 16 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  info: { flex: 1 },
  code: { fontSize: 16, fontWeight: '700', fontFamily: 'monospace' },
  date: { fontSize: 12, marginTop: 4 },
  badges: { gap: 4, alignItems: 'flex-end' },
  addBtn: { paddingVertical: 8, paddingHorizontal: 16 },
  label: { fontSize: 14, fontWeight: '600', marginBottom: 8 },
  roleCard: { paddingVertical: 12, marginBottom: 4 },
  roleText: { fontSize: 16 },
});
