import { Slot } from 'expo-router';
import { View } from 'react-native';
import { useTheme } from '../../src/theme/ThemeContext';
import { useAuthStore } from '../../src/store/authStore';
import { DrawerProvider } from '../../src/context/DrawerContext';
import { DrawerMenu, DrawerItem } from '../../src/components';

const MENU_ITEMS: DrawerItem[] = [
  { title: 'Panel', icon: '📊', route: '/(parent)/dashboard' },
  { title: 'Sınavlar', icon: '📝', route: '/(parent)/exams' },
  { title: 'Yoklama', icon: '📋', route: '/(parent)/attendance' },
  { title: 'Gelişim', icon: '📈', route: '/(parent)/evaluations' },
  { title: 'Sınıflar', icon: '🏫', route: '/(parent)/classes' },
  { title: 'Profil', icon: '👤', route: '/(parent)/profile' },
];

export default function ParentLayout() {
  const { theme } = useTheme();
  const user = useAuthStore((s) => s.user);

  return (
    <DrawerProvider>
      <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
        <Slot />
        <DrawerMenu
          items={MENU_ITEMS}
          header={{
            name: user?.fullName || 'Veli',
            role: 'Veli',
          }}
        />
      </View>
    </DrawerProvider>
  );
}
