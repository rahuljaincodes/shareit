export interface User {
  id: string;
  name: string;
  email: string;
  default_currency?: string;
  created_at?: string;
}

export interface Group {
  id: string;
  name: string;
  description: string;
  base_currency: string;
  created_by: string;
  created_at: string;
  updated_at: string;
  role?: string;
  member_count?: number;
  total_expenses?: number;
  members?: GroupMember[];
  currentUserRole?: string;
}

export interface GroupMember {
  id: string;
  name: string;
  email: string;
  role: 'owner' | 'admin' | 'member' | 'viewer';
  joined_at: string;
}

export interface ExpenseSplit {
  id?: string;
  expense_id?: string;
  user_id: string;
  user_name?: string;
  user_email?: string;
  amount: number;
  percentage?: number;
}

export interface Expense {
  id: string;
  group_id: string;
  description: string;
  amount: number;
  currency: string;
  amount_usd: number;
  amount_inr: number;
  fx_rate: number;
  category: string;
  paid_by: string;
  paid_by_name?: string;
  paid_by_email?: string;
  created_by: string;
  created_at: string;
  updated_at: string;
  synced: number;
  splits: ExpenseSplit[];
}

export interface Balance {
  user_id: string;
  name: string;
  email: string;
  total_paid: number;
  total_owed: number;
  balance: number;
}

export interface Debt {
  from: { id: string; name: string };
  to: { id: string; name: string };
  amount: number;
}

export interface BalanceResponse {
  balances: Balance[];
  debts: Debt[];
}

export interface MonthlySummary {
  month: string;
  expense_count: number;
  total_amount: number;
  total_usd: number;
  total_inr: number;
  currency: string;
  category: string;
  avg_amount: number;
}

export interface UserSummary {
  month: string;
  name: string;
  user_id: string;
  total_paid: number;
  total_owed: number;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export type SplitMethod = 'equal' | 'exact' | 'percentage';

export const CATEGORIES = [
  'general',
  'food',
  'transport',
  'accommodation',
  'entertainment',
  'shopping',
  'utilities',
  'health',
  'other',
] as const;

export type Category = (typeof CATEGORIES)[number];
