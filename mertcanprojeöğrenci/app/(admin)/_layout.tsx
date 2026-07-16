import { Slot } from 'expo-router';
import { View } from 'react-native';
import { useTheme } from '../../src/theme/ThemeContext';
import { useAuthStore } from '../../src/store/authStore';
import { DrawerProvider } from '../../src/context/DrawerContext';
import { DrawerMenu, DrawerItem } from '../../src/components';

const MENU_ITEMS: DrawerItem[] = [
  { title: 'Panel', icon: '📊', route: '/(admin)/dashboard' },
  { title: 'Kurumlar', icon: '🏠', route: '/(admin)/schools' },
  { title: 'Öğrenciler', icon: '👨‍🎓', route: '/(admin)/students' },
  { title: 'Hocalar / Öğretmenler', icon: '👩‍🏫', route: '/(admin)/teachers' },
  { title: 'Veliler', icon: '👨‍👩‍👧', route: '/(admin)/parents' },
  { title: 'Aktivasyon Kodları', icon: '🔑', route: '/(admin)/activation-codes' },
  { title: 'Raporlar', icon: '📈', route: '/(admin)/reports' },
  { title: 'Ayarlar', icon: '⚙️', route: '/(admin)/settings' },
];

export default function AdminLayout() {
  const { theme } = useTheme();
  const user = useAuthStore((s) => s.user);

  return (
    <DrawerProvider>
      <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
        <Slot />
        <DrawerMenu
          items={MENU_ITEMS}
          header={{
            name: user?.fullName || 'Admin',
            role: 'Yönetici',
          }}
        />
      </View>
    </DrawerProvider>
  );
}
