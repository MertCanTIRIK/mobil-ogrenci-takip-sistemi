import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList } from 'react-native';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../../src/firebase/config';
import { useTheme } from '../../src/theme/ThemeContext';
import { COLLECTIONS } from '../../src/constants';
import { User } from '../../src/types';
import { Card, Header, EmptyState, Loading, Avatar, Badge } from '../../src/components';
import { useDrawer } from '../../src/context/DrawerContext';

export default function ManagersScreen() {
  const { theme } = useTheme();
  const { colors } = theme;
  const { open: openDrawer } = useDrawer();
  const [managers, setManagers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchManagers = async () => {
    try {
      const q = query(collection(db, COLLECTIONS.USERS), where('role', '==', 'manager'));
      const snap = await getDocs(q);
      const list = snap.docs
        .map((d) => ({ id: d.id, ...d.data() } as User))
        .sort((a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0));
      setManagers(list);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchManagers();
  }, []);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header title="Yöneticiler" subtitle={`${managers.length} yönetici`} onMenu={openDrawer} />
      <View style={styles.content}>
        {loading ? (
          <Loading />
        ) : managers.length === 0 ? (
          <EmptyState icon="🛡️" title="Yönetici Yok" description="Henüz yönetici hesabı yok." />
        ) : (
          <FlatList
            data={managers}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <Card>
                <View style={styles.row}>
                  <Avatar name={item.fullName} size={44} />
                  <View style={styles.info}>
                    <Text style={[styles.name, { color: colors.text }]}>{item.fullName}</Text>
                    <Text style={[styles.email, { color: colors.textSecondary }]}>{item.email}</Text>
                  </View>
                  <Badge label="Yönetici" variant="info" />
                </View>
              </Card>
            )}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { flex: 1, padding: 16 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  info: { flex: 1 },
  name: { fontSize: 16, fontWeight: '600' },
  email: { fontSize: 13, marginTop: 2 },
});
