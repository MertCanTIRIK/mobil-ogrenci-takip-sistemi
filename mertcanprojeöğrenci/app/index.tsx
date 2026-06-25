import React, { useEffect } from 'react';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../src/store/authStore';
import { Loading } from '../src/components';

export default function Index() {
  const router = useRouter();
  const { user, initialized } = useAuthStore();

  useEffect(() => {
    if (!initialized) return;

    if (!user) {
      router.replace('/(auth)/login');
      return;
    }

    switch (user.role) {
      case 'admin':
        router.replace('/(admin)/dashboard');
        break;
      case 'teacher':
        router.replace('/(teacher)/dashboard');
        break;
      case 'parent':
        router.replace('/(parent)/dashboard');
        break;
      case 'student':
        router.replace('/(student)/dashboard');
        break;
      default:
        router.replace('/(auth)/login');
    }
  }, [initialized, user]);

  return <Loading message="Yükleniyor..." />;
}
