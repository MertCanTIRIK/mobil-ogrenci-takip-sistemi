import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '../../src/theme/ThemeContext';
import { useAuthStore } from '../../src/store/authStore';
import { Button, Input, Card, Header } from '../../src/components';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const { theme } = useTheme();
  const { colors } = theme;
  const { resetPassword, loading } = useAuthStore();
  const [email, setEmail] = useState('');

  const handleReset = async () => {
    if (!email) {
      Alert.alert('Hata', 'E-posta adresinizi giriniz');
      return;
    }
    try {
      await resetPassword(email);
      Alert.alert('Başarılı', 'Şifre sıfırlama bağlantısı e-posta adresinize gönderildi', [
        { text: 'Tamam', onPress: () => router.back() },
      ]);
    } catch {
      Alert.alert('Hata', 'Şifre sıfırlama bağlantısı gönderilemedi');
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header title="Şifremi Unuttum" onBack={() => router.back()} />
      <View style={styles.content}>
        <Card style={styles.card}>
          <Text style={[styles.description, { color: colors.textSecondary }]}>
            Kayıtlı e-posta adresinizi girin. Şifre sıfırlama bağlantısı gönderilecektir.
          </Text>
          <Input
            label="E-posta"
            placeholder="ornek@email.com"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
          />
          <Button title="Gönder" onPress={handleReset} loading={loading} style={styles.button} />
        </Card>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 20 },
  card: { padding: 24 },
  description: { fontSize: 14, lineHeight: 20, marginBottom: 20 },
  button: { marginTop: 8 },
});
