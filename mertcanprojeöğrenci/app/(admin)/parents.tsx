import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList } from 'react-native';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../../src/firebase/config';
import { useTheme } from '../../src/theme/ThemeContext';
import { COLLECTIONS } from '../../src/constants';
import { User } from '../../src/types';
import { Card, Avatar, SearchBar, EmptyState, Loading, Header, Badge } from '../../src/components';
import { useDrawer } from '../../src/context/DrawerContext';

export default function ParentsScreen() {
  const { theme } = useTheme();
  const { colors } = theme;
  const { open: openDrawer } = useDrawer();
  const [parents, setParents] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const fetch = async () => {
      try {
        const q = query(
          collection(db, COLLECTIONS.USERS),
          where('role', '==', 'parent')
        );
        const snap = await getDocs(q);
        const allParents = snap.docs
          .map((d) => ({ id: d.id, ...d.data() } as User))
          .sort((a, b) => {
            const aTime = a.createdAt?.toMillis?.() ?? 0;
            const bTime = b.createdAt?.toMillis?.() ?? 0;
            return bTime - aTime;
          });
        setParents(allParents);
      } catch {
        // silent
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  const filtered = parents.filter((p) =>
    p.fullName.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header title="Veliler" subtitle={`${parents.length} veli`} onMenu={openDrawer} />
      <View style={styles.content}>
        <SearchBar value={search} onChangeText={setSearch} placeholder="Veli ara..." />
        {loading ? (
          <Loading />
        ) : filtered.length === 0 ? (
          <EmptyState icon="👨‍👩‍👧" title="Veli Bulunamadı" description="Henüz veli kaydı yok." />
        ) : (
          <FlatList
            data={filtered}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <Card>
                <View style={styles.row}>
                  <Avatar name={item.fullName} />
                  <View style={styles.info}>
                    <Text style={[styles.name, { color: colors.text }]}>{item.fullName}</Text>
                    <Text style={[styles.email, { color: colors.textSecondary }]}>{item.email}</Text>
                  </View>
                  <Badge label="Veli" variant="warning" />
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
  name: { fontSize: 15, fontWeight: '600' },
  email: { fontSize: 12, marginTop: 2 },
});
