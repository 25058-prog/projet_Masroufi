export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  Transactions: undefined;
  QuickActionPlaceholder: undefined;
  Savings: undefined;
  Profile: undefined;
};

export type RootStackParamList = {
  MainTabs: undefined;
  QuickAction: undefined;
  AddTransaction: { type: 'income' | 'expense' };
  TransactionDetail: { id: string };
  Wallets: undefined;
  WalletTransfer: undefined;
  Budgets: undefined;
  Debts: undefined;
  SavingsGoalDetail: { id: string };
  Statistics: undefined;
  Settings: undefined;
  SetPin: undefined;
};
