import { Slot } from 'expo-router';
import { View } from 'react-native';
import { useTheme } from '../../src/theme/ThemeContext';
import { useAuthStore } from '../../src/store/authStore';
import { DrawerProvider } from '../../src/context/DrawerContext';
import { DrawerMenu, DrawerItem } from '../../src/components';

const MENU_ITEMS: DrawerItem[] = [
  { title: 'Panel', icon: '📊', route: '/(admin)/dashboard' },
  { title: 'Hesap Oluştur', icon: '➕', route: '/(admin)/create-account' },
  { title: 'Kurumlar', icon: '🏠', route: '/(admin)/schools' },
  { title: 'Öğrenciler', icon: '👨‍🎓', route: '/(admin)/students' },
  { title: 'Öğretmenler', icon: '👩‍🏫', route: '/(admin)/teachers' },
  { title: 'Hocalar', icon: '🕌', route: '/(admin)/hocalar' },
  { title: 'Veliler', icon: '👨‍👩‍👧', route: '/(admin)/parents' },
  { title: 'Yöneticiler', icon: '🛡️', route: '/(admin)/managers' },
  { title: 'Degerlendirme', icon: '⭐', route: '/(admin)/evaluations' },
  { title: 'Yoklama', icon: '📋', route: '/(admin)/attendance' },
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
            role: 'Admin',
          }}
        />
      </View>
    </DrawerProvider>
  );
}
