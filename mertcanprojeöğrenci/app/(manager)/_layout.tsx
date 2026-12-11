import { Slot } from 'expo-router';
import { View } from 'react-native';
import { useTheme } from '../../src/theme/ThemeContext';
import { useAuthStore } from '../../src/store/authStore';
import { DrawerProvider } from '../../src/context/DrawerContext';
import { DrawerMenu, DrawerItem } from '../../src/components';

const MENU_ITEMS: DrawerItem[] = [
  { title: 'Panel', icon: '📊', route: '/(manager)/dashboard' },
  { title: 'Hesap Oluştur', icon: '➕', route: '/(manager)/create-account' },
  { title: 'Kurumlar', icon: '🏠', route: '/(manager)/schools' },
  { title: 'Öğrenciler', icon: '👨‍🎓', route: '/(manager)/students' },
  { title: 'Öğretmenler', icon: '👩‍🏫', route: '/(manager)/teachers' },
  { title: 'Hocalar', icon: '🕌', route: '/(manager)/hocalar' },
  { title: 'Veliler', icon: '👨‍👩‍👧', route: '/(manager)/parents' },
  { title: 'Degerlendirme', icon: '⭐', route: '/(manager)/evaluations' },
  { title: 'Yoklama', icon: '📋', route: '/(manager)/attendance' },
  { title: 'Raporlar', icon: '📈', route: '/(manager)/reports' },
  { title: 'Ayarlar', icon: '⚙️', route: '/(manager)/settings' },
];

export default function ManagerLayout() {
  const { theme } = useTheme();
  const user = useAuthStore((s) => s.user);

  return (
    <DrawerProvider>
      <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
        <Slot />
        <DrawerMenu
          items={MENU_ITEMS}
          header={{
            name: user?.fullName || 'Yönetici',
            role: 'Yönetici',
          }}
        />
      </View>
    </DrawerProvider>
  );
}
