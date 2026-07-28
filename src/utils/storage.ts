import { Category, Account, Transaction, Budget, Goal, Reminder, CurrencyCode } from '../types';
import {
  INITIAL_CATEGORIES,
  INITIAL_ACCOUNTS,
  INITIAL_TRANSACTIONS,
  INITIAL_BUDGETS,
  INITIAL_GOALS,
  INITIAL_REMINDERS,
} from '../data/initialData';

const STORAGE_KEYS = {
  CATEGORIES: 'financas_categories_v1',
  ACCOUNTS: 'financas_accounts_v1',
  TRANSACTIONS: 'financas_transactions_v1',
  BUDGETS: 'financas_budgets_v1',
  GOALS: 'financas_goals_v1',
  REMINDERS: 'financas_reminders_v1',
  BASE_CURRENCY: 'financas_base_currency_v1',
};

export function loadCategories(): Category[] {
  const data = localStorage.getItem(STORAGE_KEYS.CATEGORIES);
  if (!data) return INITIAL_CATEGORIES;
  try {
    return JSON.parse(data);
  } catch {
    return INITIAL_CATEGORIES;
  }
}

export function saveCategories(categories: Category[]): void {
  localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(categories));
}

export function loadAccounts(): Account[] {
  const data = localStorage.getItem(STORAGE_KEYS.ACCOUNTS);
  if (!data) return INITIAL_ACCOUNTS;
  try {
    return JSON.parse(data);
  } catch {
    return INITIAL_ACCOUNTS;
  }
}

export function saveAccounts(accounts: Account[]): void {
  localStorage.setItem(STORAGE_KEYS.ACCOUNTS, JSON.stringify(accounts));
}

export function loadTransactions(): Transaction[] {
  const data = localStorage.getItem(STORAGE_KEYS.TRANSACTIONS);
  if (!data) return INITIAL_TRANSACTIONS;
  try {
    return JSON.parse(data);
  } catch {
    return INITIAL_TRANSACTIONS;
  }
}

export function saveTransactions(transactions: Transaction[]): void {
  localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(transactions));
}

export function loadBudgets(): Budget[] {
  const data = localStorage.getItem(STORAGE_KEYS.BUDGETS);
  if (!data) return INITIAL_BUDGETS;
  try {
    return JSON.parse(data);
  } catch {
    return INITIAL_BUDGETS;
  }
}

export function saveBudgets(budgets: Budget[]): void {
  localStorage.setItem(STORAGE_KEYS.BUDGETS, JSON.stringify(budgets));
}

export function loadGoals(): Goal[] {
  const data = localStorage.getItem(STORAGE_KEYS.GOALS);
  if (!data) return INITIAL_GOALS;
  try {
    return JSON.parse(data);
  } catch {
    return INITIAL_GOALS;
  }
}

export function saveGoals(goals: Goal[]): void {
  localStorage.setItem(STORAGE_KEYS.GOALS, JSON.stringify(goals));
}

export function loadReminders(): Reminder[] {
  const data = localStorage.getItem(STORAGE_KEYS.REMINDERS);
  if (!data) return INITIAL_REMINDERS;
  try {
    return JSON.parse(data);
  } catch {
    return INITIAL_REMINDERS;
  }
}

export function saveReminders(reminders: Reminder[]): void {
  localStorage.setItem(STORAGE_KEYS.REMINDERS, JSON.stringify(reminders));
}

export function loadBaseCurrency(): CurrencyCode {
  const data = localStorage.getItem(STORAGE_KEYS.BASE_CURRENCY);
  if (!data) return 'BRL';
  return (data as CurrencyCode) || 'BRL';
}

export function saveBaseCurrency(currency: CurrencyCode): void {
  localStorage.setItem(STORAGE_KEYS.BASE_CURRENCY, currency);
}

export function resetToInitialData(): {
  categories: Category[];
  accounts: Account[];
  transactions: Transaction[];
  budgets: Budget[];
  goals: Goal[];
  reminders: Reminder[];
  baseCurrency: CurrencyCode;
} {
  saveCategories(INITIAL_CATEGORIES);
  saveAccounts(INITIAL_ACCOUNTS);
  saveTransactions(INITIAL_TRANSACTIONS);
  saveBudgets(INITIAL_BUDGETS);
  saveGoals(INITIAL_GOALS);
  saveReminders(INITIAL_REMINDERS);
  saveBaseCurrency('BRL');

  return {
    categories: INITIAL_CATEGORIES,
    accounts: INITIAL_ACCOUNTS,
    transactions: INITIAL_TRANSACTIONS,
    budgets: INITIAL_BUDGETS,
    goals: INITIAL_GOALS,
    reminders: INITIAL_REMINDERS,
    baseCurrency: 'BRL',
  };
}
