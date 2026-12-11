import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '../../src/theme/ThemeContext';
import { Button, Card, Header } from '../../src/components';

export default function RegisterScreen() {
  const router = useRouter();
  const { theme } = useTheme();
  const { colors } = theme;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header title="Kayıt Ol" onBack={() => router.back()} />
      <View style={styles.content}>
        <Card style={styles.card}>
          <Text style={[styles.info, { color: colors.textSecondary }]}>
            Kayıt sistemi yakında aktif olacaktır.
          </Text>
          <Button title="Giriş Sayfasına Dön" onPress={() => router.back()} variant="outline" />
        </Card>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { flex: 1, padding: 20, justifyContent: 'center' },
  card: { padding: 24, alignItems: 'center' },
  info: { fontSize: 16, textAlign: 'center', marginBottom: 20, lineHeight: 24 },
});
