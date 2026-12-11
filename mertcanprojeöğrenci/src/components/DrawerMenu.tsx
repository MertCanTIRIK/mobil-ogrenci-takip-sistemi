import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Dimensions,
  TouchableWithoutFeedback,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter, usePathname } from 'expo-router';
import { useTheme } from '../theme/ThemeContext';
import { useDrawer } from '../context/DrawerContext';

export interface DrawerItem {
  title: string;
  icon: string;
  route: string;
}

interface DrawerMenuProps {
  items: DrawerItem[];
  header?: { name: string; role: string; badge?: string };
}

const DRAWER_WIDTH = 280;
const { width: SCREEN_WIDTH } = Dimensions.get('window');

export const DrawerMenu: React.FC<DrawerMenuProps> = ({ items, header }) => {
  const { theme } = useTheme();
  const { colors } = theme;
  const { isOpen, close } = useDrawer();
  const router = useRouter();
  const pathname = usePathname();
  const insets = useSafeAreaInsets();

  const translateX = useRef(new Animated.Value(-DRAWER_WIDTH)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (isOpen) {
      Animated.parallel([
        Animated.timing(translateX, {
          toValue: 0,
          duration: 250,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 1,
          duration: 250,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(translateX, {
          toValue: -DRAWER_WIDTH,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [isOpen]);

  const handleNav = (route: string) => {
    close();
    setTimeout(() => {
      router.replace(route as never);
    }, 50);
  };

  if (!isOpen) return null;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      <TouchableWithoutFeedback onPress={close}>
        <Animated.View style={[styles.overlay, { opacity }]} />
      </TouchableWithoutFeedback>

      <Animated.View
        style={[
          styles.drawer,
          {
            width: DRAWER_WIDTH,
            backgroundColor: colors.card,
            transform: [{ translateX }],
            paddingTop: Math.max(insets.top, 16),
            paddingBottom: Math.max(insets.bottom, 16),
          },
        ]}
      >
        {header && (
          <View style={[styles.headerSection, { borderBottomColor: colors.border }]}>
            <View style={[styles.avatar, { backgroundColor: colors.secondary }]}>
              <Text style={styles.avatarText}>
                {header.name.charAt(0).toUpperCase()}
              </Text>
            </View>
            <Text style={[styles.headerName, { color: colors.text }]} numberOfLines={1}>
              {header.name}
            </Text>
            <View style={styles.roleBadgeRow}>
              <Text style={[styles.headerRole, { color: colors.secondary }]}>{header.role}</Text>
              {header.badge ? (
                <Text style={[styles.headerBadge, { color: colors.textSecondary }]}>
                  {' • '}{header.badge}
                </Text>
              ) : null}
            </View>
          </View>
        )}

        <View style={styles.menuItems}>
          {items.map((item) => {
            const isActive = pathname === item.route || pathname.startsWith(item.route + '/');
            return (
              <TouchableOpacity
                key={item.route}
                style={[
                  styles.menuItem,
                  isActive && { backgroundColor: colors.secondary + '15' },
                ]}
                onPress={() => handleNav(item.route)}
                activeOpacity={0.7}
              >
                <Text style={styles.menuIcon}>{item.icon}</Text>
                <Text
                  style={[
                    styles.menuText,
                    { color: isActive ? colors.secondary : colors.text },
                    isActive && { fontWeight: '700' },
                  ]}
                >
                  {item.title}
                </Text>
                {isActive && (
                  <View style={[styles.activeBar, { backgroundColor: colors.secondary }]} />
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  drawer: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    elevation: 16,
    shadowColor: '#000',
    shadowOffset: { width: 4, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  headerSection: {
    paddingHorizontal: 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
    marginBottom: 8,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  avatarText: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FFF',
  },
  headerName: {
    fontSize: 18,
    fontWeight: '700',
  },
  roleBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  headerRole: {
    fontSize: 13,
    fontWeight: '600',
  },
  headerBadge: {
    fontSize: 13,
  },
  menuItems: {
    flex: 1,
    paddingTop: 4,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 20,
    marginHorizontal: 8,
    borderRadius: 10,
    marginBottom: 2,
  },
  menuIcon: {
    fontSize: 20,
    marginRight: 14,
    width: 28,
    textAlign: 'center',
  },
  menuText: {
    fontSize: 15,
    flex: 1,
  },
  activeBar: {
    width: 4,
    height: 24,
    borderRadius: 2,
  },
});
