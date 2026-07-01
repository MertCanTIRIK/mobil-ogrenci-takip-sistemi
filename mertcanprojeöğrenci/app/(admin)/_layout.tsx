import { Tabs } from 'expo-router';
import { Text } from 'react-native';
import { useTheme } from '../../src/theme/ThemeContext';

export default function AdminLayout() {
  const { theme } = useTheme();
  const { colors } = theme;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.tabBar,
          borderTopColor: colors.border,
        },
        tabBarActiveTintColor: colors.secondary,
        tabBarInactiveTintColor: colors.tabBarInactive,
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
      }}
    >
      <Tabs.Screen
        name="dashboard"
        options={{
          title: 'Panel',
          tabBarIcon: ({ color }) => <Text style={{ fontSize: 20, color }}>📊</Text>,
        }}
      />
      <Tabs.Screen
        name="schools"
        options={{
          title: 'Kurumlar',
          tabBarIcon: ({ color }) => <Text style={{ fontSize: 20, color }}>🏠</Text>,
        }}
      />
      <Tabs.Screen
        name="students"
        options={{
          title: 'Öğrenciler',
          tabBarIcon: ({ color }) => <Text style={{ fontSize: 20, color }}>👨‍🎓</Text>,
        }}
      />
      <Tabs.Screen
        name="teachers"
        options={{
          title: 'Hocalar',
          tabBarIcon: ({ color }) => <Text style={{ fontSize: 20, color }}>👩‍🏫</Text>,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Ayarlar',
          tabBarIcon: ({ color }) => <Text style={{ fontSize: 20, color }}>⚙️</Text>,
        }}
      />
      <Tabs.Screen name="classes" options={{ href: null }} />
      <Tabs.Screen name="class-detail" options={{ href: null }} />
      <Tabs.Screen name="parents" options={{ href: null }} />
      <Tabs.Screen name="reports" options={{ href: null }} />
      <Tabs.Screen name="activation-codes" options={{ href: null }} />
    </Tabs>
  );
}
