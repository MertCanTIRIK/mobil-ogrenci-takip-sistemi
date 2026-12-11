import { Slot } from 'expo-router';
import { View } from 'react-native';
import { useTheme } from '../../src/theme/ThemeContext';
import { useAuthStore } from '../../src/store/authStore';
import { DrawerProvider } from '../../src/context/DrawerContext';
import { DrawerMenu, DrawerItem } from '../../src/components';
import { SEVIYELER } from '../../src/constants';

const MENU_ITEMS: DrawerItem[] = [
  { title: 'Panel', icon: '📊', route: '/(hoca)/dashboard' },
  { title: 'Dini Dersler', icon: '🕌', route: '/(hoca)/exams' },
  { title: 'Değerlendirme', icon: '⭐', route: '/(hoca)/evaluations' },
  { title: 'Yoklama', icon: '📋', route: '/(hoca)/attendance' },
  { title: 'Profil', icon: '👤', route: '/(hoca)/profile' },
];

export default function HocaLayout() {
  const { theme } = useTheme();
  const user = useAuthStore((s) => s.user);
  const seviyeLabel = SEVIYELER.find((s) => s.value === user?.seviye)?.label;

  return (
    <DrawerProvider>
      <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
        <Slot />
        <DrawerMenu
          items={MENU_ITEMS}
          header={{
            name: user?.fullName || 'Hoca',
            role: 'Hoca',
            badge: seviyeLabel,
          }}
        />
      </View>
    </DrawerProvider>
  );
}
