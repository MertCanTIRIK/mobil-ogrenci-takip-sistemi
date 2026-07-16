import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Switch } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '../../src/theme/ThemeContext';
import { useAuthStore } from '../../src/store/authStore';
import { Card, Header, Avatar, Button } from '../../src/components';
import { useDrawer } from '../../src/context/DrawerContext';

export default function SettingsScreen() {
  const { theme, isDark, toggleTheme } = useTheme();
  const { colors } = theme;
  const router = useRouter();
  const { open: openDrawer } = useDrawer();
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

  const menuItems = [
    { icon: '🏠', label: 'Kurumlar', onPress: () => router.push('/(admin)/schools') },
    { icon: '👨‍🎓', label: 'Öğrenciler', onPress: () => router.push('/(admin)/students') },
    { icon: '👩‍🏫', label: 'Hocalar', onPress: () => router.push('/(admin)/teachers') },
    { icon: '👨‍👩‍👧', label: 'Veliler', onPress: () => router.push('/(admin)/parents') },
    { icon: '🔑', label: 'Aktivasyon Kodları', onPress: () => router.push('/(admin)/activation-codes') },
    { icon: '📊', label: 'Raporlar', onPress: () => router.push('/(admin)/reports') },
  ];

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      <Header title="Ayarlar" onMenu={openDrawer} />

      <View style={styles.content}>
        <Card style={styles.profileCard}>
          <View style={styles.profileRow}>
            <Avatar name={user?.fullName || '?'} size={60} uri={user?.profilePhoto} />
            <View style={styles.profileInfo}>
              <Text style={[styles.profileName, { color: colors.text }]}>{user?.fullName}</Text>
              <Text style={[styles.profileEmail, { color: colors.textSecondary }]}>{user?.email}</Text>
              <Text style={[styles.profileRole, { color: colors.secondary }]}>Admin</Text>
            </View>
          </View>
        </Card>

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

        <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>Yönetim</Text>
        <Card>
          {menuItems.map((item, index) => (
            <TouchableOpacity
              key={item.label}
              style={[
                styles.menuItem,
                index < menuItems.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.border },
              ]}
              onPress={item.onPress}
            >
              <Text style={styles.menuIcon}>{item.icon}</Text>
              <Text style={[styles.menuLabel, { color: colors.text }]}>{item.label}</Text>
              <Text style={[styles.menuArrow, { color: colors.textSecondary }]}>›</Text>
            </TouchableOpacity>
          ))}
        </Card>

        <Button title="Çıkış Yap" onPress={handleLogout} variant="danger" style={styles.logoutBtn} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16 },
  profileCard: { padding: 20 },
  profileRow: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  profileInfo: { flex: 1 },
  profileName: { fontSize: 18, fontWeight: '700' },
  profileEmail: { fontSize: 13, marginTop: 2 },
  profileRole: { fontSize: 13, fontWeight: '600', marginTop: 4 },
  themeRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  themeLabel: { fontSize: 16 },
  sectionTitle: { fontSize: 13, fontWeight: '600', marginTop: 16, marginBottom: 8, marginLeft: 4 },
  menuItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14 },
  menuIcon: { fontSize: 18, marginRight: 12 },
  menuLabel: { flex: 1, fontSize: 15 },
  menuArrow: { fontSize: 22 },
  logoutBtn: { marginTop: 24, marginBottom: 40 },
});
