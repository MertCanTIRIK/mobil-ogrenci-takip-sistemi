import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTheme } from '../../src/theme/ThemeContext';
import { useAuthStore } from '../../src/store/authStore';
import { registerSchema, RegisterFormData } from '../../src/validations';
import { Button, Input, Card, Header } from '../../src/components';
import { UserRole } from '../../src/types';

export default function RegisterScreen() {
  const router = useRouter();
  const { theme } = useTheme();
  const { colors } = theme;
  const { register, loading, error, clearError } = useAuthStore();

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: '',
      email: '',
      phone: '',
      password: '',
      confirmPassword: '',
      activationCode: '',
    },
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
      case 'teacher': router.replace('/(teacher)/dashboard'); break;
      case 'hoca': router.replace('/(hoca)/dashboard'); break;
      case 'parent': router.replace('/(parent)/dashboard'); break;
      case 'student': router.replace('/(student)/dashboard'); break;
    }
  };

  const onSubmit = async (data: RegisterFormData) => {
    try {
      await register(data.email, data.password, data.fullName, data.phone, data.activationCode);
      const currentUser = useAuthStore.getState().user;
      Alert.alert('Başarılı', 'Hesabınız oluşturuldu!', [
        { text: 'Tamam', onPress: () => currentUser && redirectByRole(currentUser.role) },
      ]);
    } catch {
      // error handled by store
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Header title="Kayıt Ol" subtitle="Aktivasyon kodu ile hesap oluştur" onBack={() => router.back()} />
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Card style={styles.card}>
            <Controller
              control={control}
              name="activationCode"
              render={({ field: { onChange, value } }) => (
                <Input
                  label="Aktivasyon Kodu"
                  placeholder="STU-XXXXXX"
                  value={value}
                  onChangeText={onChange}
                  error={errors.activationCode?.message}
                  autoCapitalize="characters"
                />
              )}
            />

            <Controller
              control={control}
              name="fullName"
              render={({ field: { onChange, value } }) => (
                <Input
                  label="Ad Soyad"
                  placeholder="Adınız Soyadınız"
                  value={value}
                  onChangeText={onChange}
                  error={errors.fullName?.message}
                  autoCapitalize="words"
                />
              )}
            />

            <Controller
              control={control}
              name="email"
              render={({ field: { onChange, value } }) => (
                <Input
                  label="E-posta"
                  placeholder="ornek@email.com"
                  value={value}
                  onChangeText={onChange}
                  error={errors.email?.message}
                  keyboardType="email-address"
                />
              )}
            />

            <Controller
              control={control}
              name="phone"
              render={({ field: { onChange, value } }) => (
                <Input
                  label="Telefon"
                  placeholder="05XX XXX XX XX"
                  value={value}
                  onChangeText={onChange}
                  error={errors.phone?.message}
                  keyboardType="phone-pad"
                />
              )}
            />

            <Controller
              control={control}
              name="password"
              render={({ field: { onChange, value } }) => (
                <Input
                  label="Şifre"
                  placeholder="En az 6 karakter"
                  value={value}
                  onChangeText={onChange}
                  error={errors.password?.message}
                  secureTextEntry
                />
              )}
            />

            <Controller
              control={control}
              name="confirmPassword"
              render={({ field: { onChange, value } }) => (
                <Input
                  label="Şifre Tekrar"
                  placeholder="Şifrenizi tekrar giriniz"
                  value={value}
                  onChangeText={onChange}
                  error={errors.confirmPassword?.message}
                  secureTextEntry
                />
              )}
            />

            <Button
              title="Kayıt Ol"
              onPress={handleSubmit(onSubmit)}
              loading={loading}
              style={styles.submitButton}
            />

            <Button
              title="Giriş Sayfasına Dön"
              onPress={() => router.back()}
              variant="outline"
            />
          </Card>
        </ScrollView>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 20,
  },
  card: {
    padding: 24,
  },
  submitButton: {
    marginTop: 8,
    marginBottom: 12,
  },
});
