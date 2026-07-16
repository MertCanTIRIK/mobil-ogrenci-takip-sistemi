import React from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, Switch } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '../../src/theme/ThemeContext';
import { useAuthStore } from '../../src/store/authStore';
import { BRANSLAR } from '../../src/constants';
import { Card, Header, Avatar, Button, Badge } from '../../src/components';
import { useDrawer } from '../../src/context/DrawerContext';

export default function TeacherProfileScreen() {
  const { theme, isDark, toggleTheme } = useTheme();
  const { colors } = theme;
  const router = useRouter();
  const { open: openDrawer } = useDrawer();
  const { user, logout } = useAuthStore();

  const bransLabel = BRANSLAR.find((b) => b.value === user?.brans)?.label || '';

  const handleLogout = () => {
    Alert.alert('Çıkış', 'Çıkış yapmak istediğinize emin misiniz?', [
      { text: 'İptal', style: 'cancel' },
      {
        text: 'Çıkış Yap',
        style: 'destructive',
        onPress: async () => {
          await logout();
          router.replace('/(auth)/login');
        },
      },
    ]);
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      <Header title="Profilim" onMenu={openDrawer} />
      <View style={styles.content}>
        <Card style={styles.profileCard}>
          <View style={styles.profileCenter}>
            <Avatar name={user?.fullName || '?'} size={80} uri={user?.profilePhoto} />
            <Text style={[styles.name, { color: colors.text }]}>{user?.fullName}</Text>
            <Text style={[styles.email, { color: colors.textSecondary }]}>{user?.email}</Text>
            <Text style={[styles.role, { color: colors.secondary }]}>Öğretmen</Text>
            {bransLabel ? (
              <View style={styles.bransRow}>
                <Badge label={`📚 ${bransLabel}`} variant="info" />
              </View>
            ) : null}
          </View>
        </Card>

        <Card>
          <View style={styles.infoRow}>
            <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>Telefon</Text>
            <Text style={[styles.infoValue, { color: colors.text }]}>{user?.phone || '-'}</Text>
          </View>
        </Card>

        {bransLabel ? (
          <Card>
            <View style={styles.infoRow}>
              <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>Branş</Text>
              <Text style={[styles.infoValue, { color: colors.text }]}>{bransLabel}</Text>
            </View>
          </Card>
        ) : null}

        <Card>
          <View style={styles.themeRow}>
            <Text style={[styles.themeLabel, { color: colors.text }]}>🌙 Karanlık Mod</Text>
            <Switch
              value={isDark}
              onValueChange={toggleTheme}
              trackColor={{ false: colors.border, true: colors.secondary }}
              thumbColor="#FFF"
            />
          </View>
        </Card>

        <Button title="Çıkış Yap" onPress={handleLogout} variant="danger" style={styles.logoutBtn} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16 },
  profileCard: { padding: 24 },
  profileCenter: { alignItems: 'center' },
  name: { fontSize: 20, fontWeight: '700', marginTop: 12 },
  email: { fontSize: 14, marginTop: 4 },
  role: { fontSize: 14, fontWeight: '600', marginTop: 4 },
  bransRow: { marginTop: 8, flexDirection: 'row' },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between' },
  infoLabel: { fontSize: 14 },
  infoValue: { fontSize: 14, fontWeight: '600' },
  themeRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  themeLabel: { fontSize: 16 },
  logoutBtn: { marginTop: 24, marginBottom: 40 },
});
