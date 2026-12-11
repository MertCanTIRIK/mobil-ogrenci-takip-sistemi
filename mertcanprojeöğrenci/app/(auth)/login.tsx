import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTheme } from '../../src/theme/ThemeContext';
import { useAuthStore } from '../../src/store/authStore';
import { loginSchema, LoginFormData } from '../../src/validations';
import { Button, Input, Card } from '../../src/components';
import { UserRole } from '../../src/types';

export default function LoginScreen() {
  const router = useRouter();
  const { theme } = useTheme();
  const { colors } = theme;
  const { login, loading, error, clearError } = useAuthStore();

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: { tc: '', password: '' },
  });

  useEffect(() => {
    if (error) {
      Alert.alert('Hata', error);
      clearError();
    }
  }, [error]);

  const redirectByRole = (role: UserRole) => {
    switch (role) {
      case 'admin': router.replace('/(admin)/dashboard'); break;
      case 'manager': router.replace('/(manager)/dashboard'); break;
      case 'teacher': router.replace('/(teacher)/dashboard'); break;
      case 'hoca': router.replace('/(hoca)/dashboard'); break;
      case 'parent': router.replace('/(parent)/dashboard'); break;
      case 'student': router.replace('/(student)/dashboard'); break;
    }
  };

  const onSubmit = async (data: LoginFormData) => {
    try {
      const email = `${data.tc}@ogrenci.local`;
      await login(email, data.password);
      const currentUser = useAuthStore.getState().user;
      if (currentUser) {
        redirectByRole(currentUser.role);
      }
    } catch {
      // error handled by store
    }
  };

  const handleForgotPassword = () => {
    router.push('/(auth)/forgot-password');
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        style={[styles.container, { backgroundColor: colors.background }]}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <Text style={styles.logo}>🎓</Text>
          <Text style={[styles.title, { color: colors.text }]}>Öğrenci Takip Mobil</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Değerlendirme Sistemi
          </Text>
        </View>

        <Card style={styles.card}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>Giriş Yap</Text>

          <Controller
            control={control}
            name="tc"
            render={({ field: { onChange, value } }) => (
              <Input
                label="TC Kimlik No"
                placeholder="12345678901"
                value={value}
                onChangeText={(text) => onChange(text.replace(/[^0-9]/g, ''))}
                error={errors.tc?.message}
                keyboardType="number-pad"
                maxLength={11}
              />
            )}
          />

          <Controller
            control={control}
            name="password"
            render={({ field: { onChange, value } }) => (
              <Input
                label="Şifre"
                placeholder="••••••"
                value={value}
                onChangeText={onChange}
                error={errors.password?.message}
                secureTextEntry
              />
            )}
          />

          <View style={styles.forgotRow}>
            <TouchableOpacity onPress={handleForgotPassword}>
              <Text style={[styles.forgotText, { color: colors.secondary }]}>
                Şifremi Unuttum
              </Text>
            </TouchableOpacity>
          </View>

          <Button
            title="Giriş Yap"
            onPress={handleSubmit(onSubmit)}
            loading={loading}
            variant="secondary"
          />
        </Card>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
  },
  logo: {
    fontSize: 64,
    marginBottom: 12,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
  },
  subtitle: {
    fontSize: 16,
    marginTop: 4,
  },
  card: {
    padding: 24,
  },
  cardTitle: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 20,
    textAlign: 'center',
  },
  forgotRow: {
    alignItems: 'flex-end',
    marginBottom: 20,
  },
  forgotText: {
    fontSize: 14,
    fontWeight: '600',
  },
});
