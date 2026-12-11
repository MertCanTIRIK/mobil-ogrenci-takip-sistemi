import React from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, Switch } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '../../src/theme/ThemeContext';
import { useAuthStore } from '../../src/store/authStore';
import { Card, Header, Avatar, Button } from '../../src/components';
import { useDrawer } from '../../src/context/DrawerContext';

export default function StudentProfileScreen() {
  const { theme, isDark, toggleTheme } = useTheme();
  const { colors } = theme;
  const { open: openDrawer } = useDrawer();
  const router = useRouter();
  const { user, logout } = useAuthStore();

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
          <View style={styles.center}>
            <Avatar name={user?.fullName || '?'} size={80} uri={user?.profilePhoto} />
            <Text style={[styles.name, { color: colors.text }]}>{user?.fullName}</Text>
            <Text style={[styles.email, { color: colors.textSecondary }]}>{user?.email}</Text>
            <Text style={[styles.role, { color: colors.secondary }]}>Öğrenci</Text>
          </View>
        </Card>

        {user?.studentCode && (
          <Card>
            <View style={styles.infoRow}>
              <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>Öğrenci Kodu</Text>
              <Text style={[styles.codeValue, { color: colors.secondary }]}>{user.studentCode}</Text>
            </View>
            <Text style={[styles.codeHint, { color: colors.textSecondary }]}>
              Bu kodu velinize verin, kayıt olurken kullanacak.
            </Text>
          </Card>
        )}

        <Card>
          <View style={styles.infoRow}>
            <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>Telefon</Text>
            <Text style={[styles.infoValue, { color: colors.text }]}>{user?.phone || '-'}</Text>
          </View>
        </Card>

        <Card>
          <View style={styles.themeRow}>
            <Text style={[styles.themeLabel, { color: colors.text }]}>Karanlık Mod</Text>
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
  center: { alignItems: 'center' },
  name: { fontSize: 20, fontWeight: '700', marginTop: 12 },
  email: { fontSize: 14, marginTop: 4 },
  role: { fontSize: 14, fontWeight: '600', marginTop: 4 },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between' },
  infoLabel: { fontSize: 14 },
  infoValue: { fontSize: 14, fontWeight: '600' },
  codeValue: { fontSize: 16, fontWeight: '700', fontFamily: 'monospace' },
  codeHint: { fontSize: 12, marginTop: 8, fontStyle: 'italic' },
  themeRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  themeLabel: { fontSize: 16 },
  logoutBtn: { marginTop: 24, marginBottom: 40 },
});
