import { Slot } from 'expo-router';
import { View } from 'react-native';
import { useTheme } from '../../src/theme/ThemeContext';
import { useAuthStore } from '../../src/store/authStore';
import { DrawerProvider } from '../../src/context/DrawerContext';
import { DrawerMenu, DrawerItem } from '../../src/components';
import { BRANSLAR } from '../../src/constants';

const MENU_ITEMS: DrawerItem[] = [
  { title: 'Panel', icon: '📊', route: '/(teacher)/dashboard' },
  { title: 'Sınavlar', icon: '📝', route: '/(teacher)/exams' },
  { title: 'Değerlendirme', icon: '⭐', route: '/(teacher)/evaluations' },
  { title: 'Sınıflarım', icon: '🏫', route: '/(teacher)/classes' },
  { title: 'Profil', icon: '👤', route: '/(teacher)/profile' },
];

export default function TeacherLayout() {
  const { theme } = useTheme();
  const user = useAuthStore((s) => s.user);
  const bransLabel = BRANSLAR.find((b) => b.value === user?.brans)?.label;

  return (
    <DrawerProvider>
      <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
        <Slot />
        <DrawerMenu
          items={MENU_ITEMS}
          header={{
            name: user?.fullName || 'Öğretmen',
            role: 'Öğretmen',
            badge: bransLabel,
          }}
        />
      </View>
    </DrawerProvider>
  );
}
