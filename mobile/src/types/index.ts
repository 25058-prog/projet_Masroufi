export type Currency = 'MRU' | 'USD' | 'EUR' | 'GBP';
export type WalletType = 'cash' | 'bank' | 'mobile_money' | 'card';
export type TransactionType = 'income' | 'expense' | 'transfer';
export type CategoryType = 'income' | 'expense';
export type DebtDirection = 'owed_to_me' | 'i_owe';
export type DebtStatus = 'pending' | 'partially_paid' | 'paid';

export interface Wallet {
  id: string;
  name: string;
  type: WalletType;
  currency: Currency;
  balance: string;
  color: string | null;
  icon: string | null;
  isArchived: boolean;
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  type: CategoryType;
  icon: string | null;
  color: string | null;
  isDefault: boolean;
}

export interface Transaction {
  id: string;
  walletId: string;
  toWalletId: string | null;
  categoryId: string | null;
  category: Category | null;
  wallet: Wallet;
  type: TransactionType;
  amount: string;
  currency: Currency;
  description: string | null;
  location: string | null;
  counterpartyName: string | null;
  counterpartyPhone: string | null;
  sourceApp: string | null;
  occurredAt: string;
}

export interface Budget {
  id: string;
  categoryId: string;
  category: Category;
  amount: string;
  currency: Currency;
  month: number;
  year: number;
  spent: number;
  remaining: number;
  percentUsed: number;
}

export interface SavingsContribution {
  id: string;
  amount: string;
  note: string | null;
  createdAt: string;
}

export interface SavingsGoal {
  id: string;
  name: string;
  icon: string | null;
  targetAmount: string;
  currentAmount: string;
  currency: Currency;
  targetDate: string | null;
  isCompleted: boolean;
  contributions?: SavingsContribution[];
}

export interface Debt {
  id: string;
  personName: string;
  direction: DebtDirection;
  amount: string;
  paidAmount: string;
  currency: Currency;
  status: DebtStatus;
  dueDate: string | null;
  notes: string | null;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface StatisticsSummary {
  period: { from: string; to: string };
  income: number;
  expense: number;
  savings: number;
  totalBalance: number;
}

export interface CategoryBreakdown {
  categoryId: string | null;
  categoryName: string;
  icon: string | null;
  color: string | null;
  amount: number;
  percent: number;
}

export interface MonthlyEvolution {
  month: number;
  year: number;
  income: number;
  expense: number;
}
