import { Slot } from 'expo-router';
import { View } from 'react-native';
import { useTheme } from '../../src/theme/ThemeContext';
import { useAuthStore } from '../../src/store/authStore';
import { DrawerProvider } from '../../src/context/DrawerContext';
import { DrawerMenu, DrawerItem } from '../../src/components';

const MENU_ITEMS: DrawerItem[] = [
  { title: 'Panel', icon: '📊', route: '/(student)/dashboard' },
  { title: 'Sınavlar', icon: '📝', route: '/(student)/exams' },
  { title: 'Gelişim', icon: '📈', route: '/(student)/progress' },
  { title: 'Sınıflarım', icon: '🏫', route: '/(student)/classes' },
  { title: 'Profil', icon: '👤', route: '/(student)/profile' },
];

export default function StudentLayout() {
  const { theme } = useTheme();
  const user = useAuthStore((s) => s.user);

  return (
    <DrawerProvider>
      <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
        <Slot />
        <DrawerMenu
          items={MENU_ITEMS}
          header={{
            name: user?.fullName || 'Öğrenci',
            role: 'Öğrenci',
          }}
        />
      </View>
    </DrawerProvider>
  );
}
