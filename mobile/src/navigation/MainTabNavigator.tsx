import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { createBottomTabNavigator, BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeProvider';
import { fontFamily, fontSize, radius, spacing } from '../theme/typography';
import { MainTabParamList, RootStackParamList } from './types';
import { HomeScreen } from '../screens/HomeScreen';
import { TransactionsScreen } from '../screens/TransactionsScreen';
import { SavingsScreen } from '../screens/SavingsScreen';
import { ProfileScreen } from '../screens/ProfileScreen';

const Tab = createBottomTabNavigator<MainTabParamList>();

const TAB_ICONS: Record<string, keyof typeof Ionicons.glyphMap> = {
  Home: 'home',
  Transactions: 'card',
  Savings: 'flag',
  Profile: 'person',
};

const TAB_LABEL_KEYS: Record<string, string> = {
  Home: 'nav.home',
  Transactions: 'nav.transactions',
  Savings: 'nav.savings',
  Profile: 'nav.profile',
};

function CustomTabBar({ state, navigation }: BottomTabBarProps) {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const rootNavigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const visibleRoutes = state.routes.filter((r) => r.name !== 'QuickActionPlaceholder');
  const midIndex = Math.floor(visibleRoutes.length / 2);

  return (
    <SafeAreaView edges={['bottom']} style={[styles.wrapper, { backgroundColor: colors.surface, borderTopColor: colors.border }]}>
      {visibleRoutes.slice(0, midIndex).map((route) => {
        const isFocused = state.routes[state.index].name === route.name;
        return (
          <TabButton
            key={route.key}
            focused={isFocused}
            icon={TAB_ICONS[route.name]}
            label={t(TAB_LABEL_KEYS[route.name])}
            onPress={() => navigation.navigate(route.name)}
          />
        );
      })}

      <Pressable onPress={() => rootNavigation.navigate('QuickAction')} style={styles.fabWrap}>
        <View style={[styles.fab, { backgroundColor: colors.primary }]}>
          <Ionicons name="add" size={30} color={colors.white} />
        </View>
      </Pressable>

      {visibleRoutes.slice(midIndex).map((route) => {
        const isFocused = state.routes[state.index].name === route.name;
        return (
          <TabButton
            key={route.key}
            focused={isFocused}
            icon={TAB_ICONS[route.name]}
            label={t(TAB_LABEL_KEYS[route.name])}
            onPress={() => navigation.navigate(route.name)}
          />
        );
      })}
    </SafeAreaView>
  );
}

function TabButton({
  focused,
  icon,
  label,
  onPress,
}: {
  focused: boolean;
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  const color = focused ? colors.primary : colors.textSecondary;

  return (
    <Pressable onPress={onPress} style={styles.tabButton}>
      <Ionicons name={icon} size={22} color={color} />
      <Text style={[styles.tabLabel, { color }]} numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  );
}

function NoopScreen() {
  return null;
}

export function MainTabNavigator() {
  return (
    <Tab.Navigator screenOptions={{ headerShown: false }} tabBar={(props) => <CustomTabBar {...props} />}>
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Transactions" component={TransactionsScreen} />
      <Tab.Screen name="QuickActionPlaceholder" component={NoopScreen} listeners={{ tabPress: (e) => e.preventDefault() }} />
      <Tab.Screen name="Savings" component={SavingsScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderTopWidth: 1,
    paddingTop: spacing.xs,
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
    paddingVertical: spacing.xs,
  },
  tabLabel: {
    fontFamily: fontFamily.medium,
    fontSize: fontSize.xs,
  },
  fabWrap: {
    flex: 1,
    alignItems: 'center',
  },
  fab: {
    width: 52,
    height: 52,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -26,
    shadowColor: '#16A34A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
});
