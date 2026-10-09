export type AccountType = 'checking' | 'credit_card' | 'cash' | 'savings';

export type CurrencyCode = 'BRL' | 'USD' | 'EUR' | 'GBP' | 'CAD' | 'JPY' | 'ARS' | 'CLP' | 'MXN';

export interface ExchangeRates {
  base: CurrencyCode;
  rates: Record<string, number>;
  updatedAt: string;
}

export type CategoryType = 'expense' | 'income';

export interface Subcategory {
  id: string;
  name: string;
}

export interface Category {
  id: string;
  name: string;
  type: CategoryType;
  color: string;
  icon: string;
  subcategories: Subcategory[];
}

export interface Account {
  id: string;
  name: string;
  type: AccountType;
  balance: number;
  color: string;
  icon: string;
  currency?: CurrencyCode; // Multi-currency account balance
  closingDay?: number; // Dia do fechamento (cartão)
  dueDay?: number;     // Dia do vencimento (cartão)
  creditLimit?: number; // Limite total (cartão)
}

export type TransactionType = 'income' | 'expense' | 'transfer';

export interface Transaction {
  id: string;
  description: string;
  amount: number;
  type: TransactionType;
  date: string; // YYYY-MM-DD
  categoryId: string;
  subcategoryId?: string;
  accountId: string;
  destinationAccountId?: string; // Para transferências
  isRecurring: boolean;
  recurrenceFrequency?: 'monthly' | 'weekly' | 'yearly';
  recurrenceEndDate?: string; // YYYY-MM-DD — até quando o lançamento é replicado
  currentInstallment?: number; // ex: 2
  totalInstallments?: number;   // ex: 10 (2/10)
  receiptUrl?: string;
  notes?: string;
  currency?: CurrencyCode;
  isPaid?: boolean; // false = pendente; ausente (lançamentos antigos) = decide pela data
  seriesId?: string; // agrupa as ocorrências de um recorrente ou parcelamento
  invoiceKey?: string; // YYYY-MM da fatura de cartão que esta transferência paga
}

export interface Budget {
  id: string;
  categoryId: string;
  month: string; // YYYY-MM
  limit: number;
}

export interface Goal {
  id: string;
  title: string;
  targetAmount: number;
  currentAmount: number;
  targetDate: string; // YYYY-MM-DD
  color: string;
  icon: string;
  accountType?: 'unassigned' | 'dedicated'; // Progress based on unassigned savings vs dedicated savings account
  accountId?: string; // Optional dedicated savings account ID
  currency?: CurrencyCode;
  notes?: string;
}

export interface Reminder {
  id: string;
  title: string;
  amount: number;
  type: 'expense' | 'income';
  dueDate: string; // YYYY-MM-DD
  categoryId?: string;
  accountId?: string;
  currency?: CurrencyCode;
  isPaid: boolean;
  reminderDaysBefore: number; // Notification time: 0 (on due date), 1, 2, 3, 7 days before
  recurrence?: 'none' | 'monthly' | 'weekly' | 'yearly';
  notes?: string;
}

export interface AiAnalysis {
  score: number;
  summary: string;
  highlights: string[];
  recommendations: string[];
  categoryAdvice?: {
    category: string;
    advice: string;
  }[];
}

export type ActiveTab =
  | 'dashboard'
  | 'transactions'
  | 'budgets'
  | 'accounts'
  | 'categories'
  | 'goals'
  | 'reports'
  | 'reminders'
  | 'ai';

