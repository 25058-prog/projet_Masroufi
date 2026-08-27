import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { RootStackParamList } from './types';
import { useAuthStore } from '../store/useAuthStore';
import { useTheme } from '../theme/ThemeProvider';
import { AuthNavigator } from './AuthNavigator';
import { MainTabNavigator } from './MainTabNavigator';
import { SplashScreen } from '../screens/SplashScreen';
import { QuickActionScreen } from '../screens/QuickActionScreen';
import { AddTransactionScreen } from '../screens/AddTransactionScreen';
import { TransactionDetailScreen } from '../screens/TransactionDetailScreen';
import { WalletsScreen } from '../screens/WalletsScreen';
import { WalletTransferScreen } from '../screens/WalletTransferScreen';
import { BudgetsScreen } from '../screens/BudgetsScreen';
import { DebtsScreen } from '../screens/DebtsScreen';
import { SavingsGoalDetailScreen } from '../screens/SavingsGoalDetailScreen';
import { StatisticsScreen } from '../screens/StatisticsScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { SetPinScreen } from '../screens/security/SetPinScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  const { isHydrating, user } = useAuthStore();
  const { colors } = useTheme();
  const { t } = useTranslation();

  if (isHydrating) {
    return <SplashScreen />;
  }

  if (!user) {
    return <AuthNavigator />;
  }

  const modalHeaderOptions = {
    headerShown: true,
    headerStyle: { backgroundColor: colors.surface },
    headerTintColor: colors.textPrimary,
    headerShadowVisible: false,
  };

  return (
    <Stack.Navigator>
      <Stack.Screen name="MainTabs" component={MainTabNavigator} options={{ headerShown: false }} />

      <Stack.Group screenOptions={{ presentation: 'transparentModal', animation: 'fade' }}>
        <Stack.Screen name="QuickAction" component={QuickActionScreen} options={{ headerShown: false }} />
      </Stack.Group>

      <Stack.Group screenOptions={{ presentation: 'modal' }}>
        <Stack.Screen
          name="AddTransaction"
          component={AddTransactionScreen}
          options={{ ...modalHeaderOptions, title: '' }}
        />
        <Stack.Screen
          name="TransactionDetail"
          component={TransactionDetailScreen}
          options={{ ...modalHeaderOptions, title: t('transactions.details') }}
        />
        <Stack.Screen name="Wallets" component={WalletsScreen} options={{ ...modalHeaderOptions, title: t('wallets.title') }} />
        <Stack.Screen
          name="WalletTransfer"
          component={WalletTransferScreen}
          options={{ ...modalHeaderOptions, title: t('wallets.transfer') }}
        />
        <Stack.Screen name="Budgets" component={BudgetsScreen} options={{ ...modalHeaderOptions, title: t('budgets.title') }} />
        <Stack.Screen name="Debts" component={DebtsScreen} options={{ ...modalHeaderOptions, title: t('debts.title') }} />
        <Stack.Screen
          name="SavingsGoalDetail"
          component={SavingsGoalDetailScreen}
          options={{ ...modalHeaderOptions, title: t('savings.title') }}
        />
        <Stack.Screen name="Statistics" component={StatisticsScreen} options={{ ...modalHeaderOptions, title: t('statistics.title') }} />
        <Stack.Screen name="Settings" component={SettingsScreen} options={{ ...modalHeaderOptions, title: t('profile.settings') }} />
        <Stack.Screen name="SetPin" component={SetPinScreen} options={{ ...modalHeaderOptions, title: t('security.pinLock') }} />
      </Stack.Group>
    </Stack.Navigator>
  );
}
