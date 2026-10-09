import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { DashboardView } from './components/DashboardView';
import { TransactionsView } from './components/TransactionsView';
import { BudgetsView } from './components/BudgetsView';
import { AccountsView } from './components/AccountsView';
import { CategoriesView } from './components/CategoriesView';
import { GoalsView } from './components/GoalsView';
import { RemindersView } from './components/RemindersView';
import { ReportsView } from './components/ReportsView';
import { AiAdvisorView } from './components/AiAdvisorView';

import { TransactionModal } from './components/TransactionModal';
import { ReceiptScannerModal } from './components/ReceiptScannerModal';
import { BudgetModal } from './components/BudgetModal';
import { AccountModal } from './components/AccountModal';
import { GoalModal } from './components/GoalModal';
import { DepositGoalModal } from './components/DepositGoalModal';
import { CategoryModal } from './components/CategoryModal';
import { ReminderModal } from './components/ReminderModal';
import { AuthModal } from './components/AuthModal';
import { AuthScreen } from './components/AuthScreen';
import { SeriesScopeModal, SeriesScope } from './components/SeriesScopeModal';
import { ImportModal } from './components/ImportModal';
import { DataModal } from './components/DataModal';
import { InvoicesModal } from './components/InvoicesModal';

import {
  ActiveTab,
  Category,
  Account,
  Transaction,
  Budget,
  Goal,
  Reminder,
} from './types';

import {
  loadCategories,
  saveCategories,
  loadAccounts,
  saveAccounts,
  loadTransactions,
  saveTransactions,
  loadBudgets,
  saveBudgets,
  loadGoals,
  saveGoals,
  loadReminders,
  saveReminders,
} from './utils/storage';

import { auth, onAuthStateChanged, signOut, User } from './lib/firebase';
import {
  initializeUserData,
  subscribeToUserData,
  saveCategoryToFirestore,
  deleteCategoryFromFirestore,
  saveAccountToFirestore,
  deleteAccountFromFirestore,
  saveTransactionToFirestore,
  deleteTransactionFromFirestore,
  saveBudgetToFirestore,
  deleteBudgetFromFirestore,
  saveGoalToFirestore,
  deleteGoalFromFirestore,
  saveReminderToFirestore,
  deleteReminderFromFirestore,
} from './utils/firestoreSync';

import { getCurrentMonthFormatted } from './utils/formatters';
import { getRecurrenceDates } from './utils/recurrence';
import { applyTransaction, isTransactionPending, todayISO } from './utils/balances';
import { BackupData } from './utils/exporters';
import { useTheme } from './utils/theme';

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const { theme, toggleTheme } = useTheme();
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  const [categories, setCategories] = useState<Category[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([]);

  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [currentMonth, setCurrentMonth] = useState<string>(getCurrentMonthFormatted());

  // Modals state
  const [isTransactionModalOpen, setIsTransactionModalOpen] = useState(false);
  const [transactionToEdit, setTransactionToEdit] = useState<Transaction | null>(null);
  const [prefillTransactionData, setPrefillTransactionData] = useState<Partial<Transaction> | null>(null);

  const [isReceiptScannerOpen, setIsReceiptScannerOpen] = useState(false);

  const [isBudgetModalOpen, setIsBudgetModalOpen] = useState(false);
  const [budgetToEdit, setBudgetToEdit] = useState<Budget | null>(null);

  const [isAccountModalOpen, setIsAccountModalOpen] = useState(false);
  const [accountToEdit, setAccountToEdit] = useState<Account | null>(null);

  const [isGoalModalOpen, setIsGoalModalOpen] = useState(false);
  const [goalToEdit, setGoalToEdit] = useState<Goal | null>(null);

  const [isDepositGoalModalOpen, setIsDepositGoalModalOpen] = useState(false);
  const [goalForDeposit, setGoalForDeposit] = useState<Goal | null>(null);

  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [categoryToEdit, setCategoryToEdit] = useState<Category | null>(null);

  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [isDataModalOpen, setIsDataModalOpen] = useState(false);
  const [invoiceCardId, setInvoiceCardId] = useState<string | null>(null);

  // Edit/delete of an entry that belongs to a series waits for the user to pick the scope
  const [pendingSeriesAction, setPendingSeriesAction] = useState<
    | { kind: 'edit'; txData: Omit<Transaction, 'id'>; id: string }
    | { kind: 'delete'; id: string }
    | null
  >(null);

  const [isReminderModalOpen, setIsReminderModalOpen] = useState(false);
  const [reminderToEdit, setReminderToEdit] = useState<Reminder | null>(null);

  // Firebase Auth State Listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      if (user) {
        await initializeUserData(user.uid, user.email || '', user.displayName || '');
      } else {
        setCategories([]);
        setAccounts([]);
        setTransactions([]);
        setBudgets([]);
        setGoals([]);
        setReminders([]);
      }
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Firestore Realtime Synchronization
  useEffect(() => {
    if (!currentUser) return;
    const unsubscribe = subscribeToUserData(currentUser.uid, (data) => {
      setCategories(data.categories);
      setAccounts(data.accounts);
      setTransactions(data.transactions);
      setBudgets(data.budgets);
      setGoals(data.goals);
      setReminders(data.reminders);
    });
    return () => unsubscribe();
  }, [currentUser]);


  // Persists only what changed: the given transactions, the removed ids and the accounts whose balance moved
  const commitTransactions = (upserts: Transaction[], deletedIds: string[], nextAccounts: Account[]) => {
    const changedAccounts = nextAccounts.filter((a) => {
      const previous = accounts.find((p) => p.id === a.id);
      return !previous || previous.balance !== a.balance;
    });

    if (currentUser) {
      const uid = currentUser.uid;
      const writes: Promise<void>[] = [
        ...upserts.map((tx) => saveTransactionToFirestore(uid, tx)),
        ...deletedIds.map((id) => deleteTransactionFromFirestore(uid, id)),
        ...changedAccounts.map((acc) => saveAccountToFirestore(uid, acc)),
      ];
      Promise.all(writes).catch((err) => console.error('Erro ao salvar lançamentos:', err));
    } else {
      const touched = new Set([...upserts.map((t) => t.id), ...deletedIds]);
      const nextTransactions = [...upserts, ...transactions.filter((t) => !touched.has(t.id))];
      setTransactions(nextTransactions);
      saveTransactions(nextTransactions);
      setAccounts(nextAccounts);
      saveAccounts(nextAccounts);
    }
  };

  // Other entries of the same series that an edit/delete with this scope reaches
  const getSeriesSiblings = (tx: Transaction, scope: SeriesScope): Transaction[] => {
    if (!tx.seriesId || scope === 'one') return [];
    return transactions.filter(
      (t) => t.seriesId === tx.seriesId && t.id !== tx.id && (scope === 'all' || t.date > tx.date)
    );
  };

  const hasSeriesSiblings = (tx?: Transaction) =>
    !!tx?.seriesId && transactions.some((t) => t.seriesId === tx.seriesId && t.id !== tx.id);

  // Save Transaction Handler
  const handleSaveTransaction = (
    txData: Omit<Transaction, 'id'>,
    idToUpdate?: string,
    scope: SeriesScope = 'one'
  ) => {
    const oldTx = idToUpdate ? transactions.find((t) => t.id === idToUpdate) : undefined;
    const today = todayISO();
    const now = Date.now();
    let nextAccounts = accounts;
    const upserts: Transaction[] = [];

    if (oldTx) nextAccounts = applyTransaction(nextAccounts, oldTx, -1);

    const add = (tx: Transaction) => {
      upserts.push(tx);
      nextAccounts = applyTransaction(nextAccounts, tx, 1);
    };

    // An entry that is already part of an installment plan or a replicated series is edited in place
    const startsInstallments = (txData.totalInstallments ?? 0) > 1 && !oldTx?.totalInstallments;
    const alreadyReplicated = !!(oldTx?.isRecurring && oldTx.recurrenceEndDate);
    const recurrenceDates =
      txData.isRecurring && txData.recurrenceEndDate && !alreadyReplicated
        ? getRecurrenceDates(txData.date, txData.recurrenceEndDate, txData.recurrenceFrequency || 'monthly')
        : [];

    if (startsInstallments) {
      const total = txData.totalInstallments!;
      const perInstallment = parseFloat((txData.amount / total).toFixed(2));
      // Monthly dates with the day clamped to shorter months
      const far = `${Number(txData.date.slice(0, 4)) + 10}-12-31`;
      const dates = getRecurrenceDates(txData.date, far, 'monthly').slice(0, total);

      dates.forEach((date, i) => {
        add({
          ...txData,
          id: idToUpdate && i === 0 ? idToUpdate : `tx-${now}-${i + 1}`,
          amount: perInstallment,
          date,
          description: `${txData.description} (${i + 1}/${total}x)`,
          currentInstallment: i + 1,
          seriesId: `ser-${now}`,
          isPaid: i === 0 ? txData.isPaid ?? date <= today : date <= today,
        });
      });
    } else if (recurrenceDates.length > 1) {
      recurrenceDates.forEach((date, i) => {
        add({
          ...txData,
          id: idToUpdate && i === 0 ? idToUpdate : `tx-${now}-r${i + 1}`,
          date,
          seriesId: `ser-${now}`,
          isPaid: i === 0 ? txData.isPaid ?? date <= today : date <= today,
        });
      });
    } else {
      add({
        ...txData,
        id: idToUpdate || `tx-${now}`,
        // Fields the form does not edit are carried over from the saved entry
        currentInstallment: oldTx?.totalInstallments ? oldTx.currentInstallment : txData.currentInstallment,
        totalInstallments: oldTx?.totalInstallments ?? txData.totalInstallments,
        seriesId: oldTx?.seriesId,
        invoiceKey: oldTx?.invoiceKey,
        isPaid: txData.isPaid ?? txData.date <= today,
      });

      // Same change on the rest of the series; each entry keeps its own date, status and installment number
      if (oldTx) {
        const baseDescription = txData.description.replace(/ \(\d+\/\d+x\)$/, '');
        for (const sibling of getSeriesSiblings(oldTx, scope)) {
          nextAccounts = applyTransaction(nextAccounts, sibling, -1);
          add({
            ...sibling,
            description: sibling.totalInstallments
              ? `${baseDescription} (${sibling.currentInstallment}/${sibling.totalInstallments}x)`
              : baseDescription,
            amount: txData.amount,
            type: txData.type,
            categoryId: txData.categoryId,
            subcategoryId: txData.subcategoryId,
            accountId: txData.accountId,
            notes: txData.notes,
          });
        }
      }
    }

    commitTransactions(upserts, [], nextAccounts);
    setTransactionToEdit(null);
    setPrefillTransactionData(null);
  };

  // Editing an entry of a series first asks how far the change should go
  const requestSaveTransaction = (txData: Omit<Transaction, 'id'>, idToUpdate?: string) => {
    const oldTx = idToUpdate ? transactions.find((t) => t.id === idToUpdate) : undefined;
    if (idToUpdate && hasSeriesSiblings(oldTx)) {
      setPendingSeriesAction({ kind: 'edit', txData, id: idToUpdate });
    } else {
      handleSaveTransaction(txData, idToUpdate);
    }
  };

  // Delete Transaction Handler
  const handleDeleteTransaction = (id: string, scope: SeriesScope = 'one') => {
    const tx = transactions.find((t) => t.id === id);
    if (!tx) return;

    const removed = [tx, ...getSeriesSiblings(tx, scope)];
    const nextAccounts = removed.reduce((accs, t) => applyTransaction(accs, t, -1), accounts);
    commitTransactions([], removed.map((t) => t.id), nextAccounts);
  };

  const requestDeleteTransaction = (id: string) => {
    const tx = transactions.find((t) => t.id === id);
    if (hasSeriesSiblings(tx)) {
      setPendingSeriesAction({ kind: 'delete', id });
    } else {
      handleDeleteTransaction(id);
    }
  };

  const handleSeriesScopeChosen = (scope: SeriesScope) => {
    if (pendingSeriesAction?.kind === 'edit') {
      handleSaveTransaction(pendingSeriesAction.txData, pendingSeriesAction.id, scope);
    } else if (pendingSeriesAction?.kind === 'delete') {
      handleDeleteTransaction(pendingSeriesAction.id, scope);
    }
    setPendingSeriesAction(null);
  };

  // Paid/pending does not touch the stored balance: it only decides whether the entry counts in the current one
  const handleTogglePaidTransaction = (id: string) => {
    const tx = transactions.find((t) => t.id === id);
    if (!tx) return;
    commitTransactions([{ ...tx, isPaid: isTransactionPending(tx) }], [], accounts);
  };

  const handleImportTransactions = (items: Omit<Transaction, 'id'>[]) => {
    const now = Date.now();
    const created: Transaction[] = items.map((item, i) => ({ ...item, id: `tx-${now}-i${i + 1}` }));
    const nextAccounts = created.reduce((accs, tx) => applyTransaction(accs, tx, 1), accounts);
    commitTransactions(created, [], nextAccounts);
  };

  const handlePayInvoice = (cardId: string, invoiceKey: string, amount: number, fromAccountId: string) => {
    const card = accounts.find((a) => a.id === cardId);
    if (!card || amount <= 0) return;
    const [year, month] = invoiceKey.split('-');
    const payment: Transaction = {
      id: `tx-${Date.now()}`,
      description: `Pagamento fatura ${card.name} (${month}/${year})`,
      amount,
      type: 'transfer',
      date: todayISO(),
      categoryId: 'cat-outros',
      accountId: fromAccountId,
      destinationAccountId: cardId,
      isRecurring: false,
      isPaid: true,
      invoiceKey,
    };
    commitTransactions([payment], [], applyTransaction(accounts, payment, 1));
  };

  // Restores a backup by adding/overwriting items with the same id; nothing that is not in the file is removed
  const handleRestoreBackup = (backup: BackupData) => {
    if (currentUser) {
      const uid = currentUser.uid;
      const writes: Promise<void>[] = [
        ...backup.categories.map((item) => saveCategoryToFirestore(uid, item)),
        ...backup.accounts.map((item) => saveAccountToFirestore(uid, item)),
        ...backup.transactions.map((item) => saveTransactionToFirestore(uid, item)),
        ...backup.budgets.map((item) => saveBudgetToFirestore(uid, item)),
        ...backup.goals.map((item) => saveGoalToFirestore(uid, item)),
        ...backup.reminders.map((item) => saveReminderToFirestore(uid, item)),
      ];
      Promise.all(writes).catch((err) => console.error('Erro ao restaurar backup:', err));
    } else {
      const merge = <T extends { id: string }>(current: T[], incoming: T[]): T[] => {
        const ids = new Set(incoming.map((item) => item.id));
        return [...incoming, ...current.filter((item) => !ids.has(item.id))];
      };
      const next = {
        categories: merge(categories, backup.categories),
        accounts: merge(accounts, backup.accounts),
        transactions: merge(transactions, backup.transactions),
        budgets: merge(budgets, backup.budgets),
        goals: merge(goals, backup.goals),
        reminders: merge(reminders, backup.reminders),
      };
      setCategories(next.categories);
      saveCategories(next.categories);
      setAccounts(next.accounts);
      saveAccounts(next.accounts);
      setTransactions(next.transactions);
      saveTransactions(next.transactions);
      setBudgets(next.budgets);
      saveBudgets(next.budgets);
      setGoals(next.goals);
      saveGoals(next.goals);
      setReminders(next.reminders);
      saveReminders(next.reminders);
    }
  };

  // Budget Handlers
  const handleSaveBudget = (categoryId: string, limit: number, month: string) => {
    let newBudgets = [...budgets];
    const existingIndex = newBudgets.findIndex(
      (b) => b.categoryId === categoryId && b.month === month
    );

    const bgtItem: Budget = {
      id: existingIndex >= 0 ? newBudgets[existingIndex].id : `bgt-${Date.now()}`,
      categoryId,
      limit,
      month,
    };

    if (currentUser) {
      saveBudgetToFirestore(currentUser.uid, bgtItem);
    } else {
      if (existingIndex >= 0) {
        newBudgets[existingIndex] = bgtItem;
      } else {
        newBudgets.push(bgtItem);
      }
      setBudgets(newBudgets);
      saveBudgets(newBudgets);
    }
    setBudgetToEdit(null);
  };

  const handleDeleteBudget = (id: string) => {
    if (currentUser) {
      deleteBudgetFromFirestore(currentUser.uid, id);
    } else {
      const filtered = budgets.filter((b) => b.id !== id);
      setBudgets(filtered);
      saveBudgets(filtered);
    }
  };

  // Account Handlers
  const handleSaveAccount = (accountData: Omit<Account, 'id'>, id?: string) => {
    const accItem: Account = {
      ...accountData,
      id: id || `acc-${Date.now()}`,
    };

    if (currentUser) {
      saveAccountToFirestore(currentUser.uid, accItem);
    } else {
      let newAccounts = [...accounts];
      if (id) {
        newAccounts = newAccounts.map((a) => (a.id === id ? accItem : a));
      } else {
        newAccounts.push(accItem);
      }
      setAccounts(newAccounts);
      saveAccounts(newAccounts);
    }
    setAccountToEdit(null);
  };

  const handleDeleteAccount = (id: string) => {
    if (currentUser) {
      deleteAccountFromFirestore(currentUser.uid, id);
    } else {
      const filtered = accounts.filter((a) => a.id !== id);
      setAccounts(filtered);
      saveAccounts(filtered);
    }
  };

  // Goal Handlers
  const handleSaveGoal = (goalData: Omit<Goal, 'id'>, id?: string) => {
    const goalItem: Goal = {
      ...goalData,
      id: id || `goal-${Date.now()}`,
    };

    if (currentUser) {
      saveGoalToFirestore(currentUser.uid, goalItem);
    } else {
      let newGoals = [...goals];
      if (id) {
        newGoals = newGoals.map((g) => (g.id === id ? goalItem : g));
      } else {
        newGoals.push(goalItem);
      }
      setGoals(newGoals);
      saveGoals(newGoals);
    }
    setGoalToEdit(null);
  };

  const handleDeleteGoal = (id: string) => {
    if (currentUser) {
      deleteGoalFromFirestore(currentUser.uid, id);
    } else {
      const filtered = goals.filter((g) => g.id !== id);
      setGoals(filtered);
      saveGoals(filtered);
    }
  };

  const handleDepositGoal = (goalId: string, amount: number, isWithdrawal: boolean) => {
    const targetGoal = goals.find((g) => g.id === goalId);
    if (!targetGoal) return;

    const delta = isWithdrawal ? -amount : amount;
    const updatedGoal: Goal = {
      ...targetGoal,
      currentAmount: Math.max(0, targetGoal.currentAmount + delta),
    };

    if (currentUser) {
      saveGoalToFirestore(currentUser.uid, updatedGoal);
    } else {
      const newGoals = goals.map((g) => (g.id === goalId ? updatedGoal : g));
      setGoals(newGoals);
      saveGoals(newGoals);
    }
    setGoalForDeposit(null);
  };

  // Category Handlers
  const handleSaveCategory = (categoryData: Omit<Category, 'id'>, id?: string) => {
    const catItem: Category = {
      ...categoryData,
      id: id || `cat-${Date.now()}`,
    };

    if (currentUser) {
      saveCategoryToFirestore(currentUser.uid, catItem);
    } else {
      let newCategories = [...categories];
      if (id) {
        newCategories = newCategories.map((c) => (c.id === id ? catItem : c));
      } else {
        newCategories.push(catItem);
      }
      setCategories(newCategories);
      saveCategories(newCategories);
    }
    setCategoryToEdit(null);
  };

  const handleDeleteCategory = (id: string) => {
    if (currentUser) {
      deleteCategoryFromFirestore(currentUser.uid, id);
    } else {
      const filtered = categories.filter((c) => c.id !== id);
      setCategories(filtered);
      saveCategories(filtered);
    }
  };

  // Reminder Handlers
  const handleSaveReminder = (reminderData: Omit<Reminder, 'id'>, id?: string) => {
    const remItem: Reminder = {
      ...reminderData,
      id: id || `rem-${Date.now()}`,
    };

    if (currentUser) {
      saveReminderToFirestore(currentUser.uid, remItem);
    } else {
      let newReminders = [...reminders];
      if (id) {
        newReminders = newReminders.map((r) => (r.id === id ? remItem : r));
      } else {
        newReminders.push(remItem);
      }
      setReminders(newReminders);
      saveReminders(newReminders);
    }
    setReminderToEdit(null);
  };

  const handleDeleteReminder = (id: string) => {
    if (currentUser) {
      deleteReminderFromFirestore(currentUser.uid, id);
    } else {
      const filtered = reminders.filter((r) => r.id !== id);
      setReminders(filtered);
      saveReminders(filtered);
    }
  };

  const handleTogglePaidReminder = (id: string) => {
    const targetRem = reminders.find((r) => r.id === id);
    if (!targetRem) return;

    const updatedRem: Reminder = {
      ...targetRem,
      isPaid: !targetRem.isPaid,
    };

    if (currentUser) {
      saveReminderToFirestore(currentUser.uid, updatedRem);
    } else {
      const newReminders = reminders.map((r) => (r.id === id ? updatedRem : r));
      setReminders(newReminders);
      saveReminders(newReminders);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  // 1. Loading State
  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas text-fg">
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-on-primary font-bold text-2xl shadow-xl shadow-primary/30 animate-pulse">
            $
          </div>
          <div>
            <h2 className="text-sm font-semibold text-fg">
              Carregando Finanças
            </h2>
            <p className="text-xs text-faint mt-1">
              Verificando sessão segura...
            </p>
          </div>
        </div>
      </div>
    );
  }

  // 2. Unauthenticated Gate Screen
  if (!currentUser) {
    return <AuthScreen />;
  }

  // 3. Authenticated Dashboard Screen
  return (
    <div className="min-h-screen bg-canvas font-sans text-fg antialiased pb-16 lg:pl-64">
      {/* Sidebar, Top Bar & Navigation */}
      <Navbar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        currentMonth={currentMonth}
        onMonthChange={setCurrentMonth}
        onOpenNewTransaction={() => {
          setTransactionToEdit(null);
          setPrefillTransactionData(null);
          setIsTransactionModalOpen(true);
        }}
        currentUser={currentUser}
        onOpenAuthModal={() => setIsAuthModalOpen(true)}
        onSignOut={handleSignOut}
        onOpenDataModal={() => setIsDataModalOpen(true)}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      {/* Main Container */}
      <main className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
        {activeTab === 'dashboard' && (
          <DashboardView
            transactions={transactions}
            categories={categories}
            accounts={accounts}
            budgets={budgets}
            goals={goals}
            currentMonth={currentMonth}
            onOpenNewTransaction={() => {
              setTransactionToEdit(null);
              setPrefillTransactionData(null);
              setIsTransactionModalOpen(true);
            }}
            onOpenReceiptScanner={() => setIsReceiptScannerOpen(true)}
            onNavigateTab={setActiveTab}
          />
        )}

        {activeTab === 'transactions' && (
          <TransactionsView
            transactions={transactions}
            categories={categories}
            accounts={accounts}
            currentMonth={currentMonth}
            onOpenNewTransaction={() => {
              setTransactionToEdit(null);
              setPrefillTransactionData(null);
              setIsTransactionModalOpen(true);
            }}
            onOpenReceiptScanner={() => setIsReceiptScannerOpen(true)}
            onEditTransaction={(tx) => {
              setTransactionToEdit(tx);
              setPrefillTransactionData(null);
              setIsTransactionModalOpen(true);
            }}
            onDeleteTransaction={requestDeleteTransaction}
            onTogglePaid={handleTogglePaidTransaction}
            onOpenImport={() => setIsImportModalOpen(true)}
          />
        )}

        {activeTab === 'budgets' && (
          <BudgetsView
            budgets={budgets}
            categories={categories}
            transactions={transactions}
            currentMonth={currentMonth}
            onOpenBudgetModal={(b) => {
              setBudgetToEdit(b || null);
              setIsBudgetModalOpen(true);
            }}
            onDeleteBudget={handleDeleteBudget}
          />
        )}

        {activeTab === 'accounts' && (
          <AccountsView
            accounts={accounts}
            transactions={transactions}
            onOpenInvoices={(card) => setInvoiceCardId(card.id)}
            onOpenAccountModal={(acc) => {
              setAccountToEdit(acc || null);
              setIsAccountModalOpen(true);
            }}
            onOpenTransferModal={() => {
              setTransactionToEdit(null);
              setPrefillTransactionData({ type: 'transfer' });
              setIsTransactionModalOpen(true);
            }}
            onDeleteAccount={handleDeleteAccount}
          />
        )}

        {activeTab === 'categories' && (
          <CategoriesView
            categories={categories}
            onOpenCategoryModal={(cat) => {
              setCategoryToEdit(cat || null);
              setIsCategoryModalOpen(true);
            }}
            onDeleteCategory={handleDeleteCategory}
          />
        )}

        {activeTab === 'goals' && (
          <GoalsView
            goals={goals}
            onOpenGoalModal={(g) => {
              setGoalToEdit(g || null);
              setIsGoalModalOpen(true);
            }}
            onOpenDepositModal={(g) => {
              setGoalForDeposit(g);
              setIsDepositGoalModalOpen(true);
            }}
            onDeleteGoal={handleDeleteGoal}
          />
        )}

        {activeTab === 'reminders' && (
          <RemindersView
            reminders={reminders}
            categories={categories}
            accounts={accounts}
            onOpenReminderModal={(r) => {
              setReminderToEdit(r || null);
              setIsReminderModalOpen(true);
            }}
            onDeleteReminder={handleDeleteReminder}
            onTogglePaid={handleTogglePaidReminder}
          />
        )}

        {activeTab === 'reports' && (
          <ReportsView
            transactions={transactions}
            categories={categories}
            accounts={accounts}
            currentMonth={currentMonth}
          />
        )}

        {activeTab === 'ai' && (
          <AiAdvisorView
            transactions={transactions}
            budgets={budgets}
            accounts={accounts}
            goals={goals}
            currentMonth={currentMonth}
          />
        )}
      </main>

      {/* Global Modals */}
      <TransactionModal
        isOpen={isTransactionModalOpen}
        onClose={() => {
          setIsTransactionModalOpen(false);
          setTransactionToEdit(null);
          setPrefillTransactionData(null);
        }}
        onSave={requestSaveTransaction}
        transactionToEdit={transactionToEdit}
        categories={categories}
        accounts={accounts}
        onOpenReceiptScanner={() => setIsReceiptScannerOpen(true)}
        prefillData={prefillTransactionData}
      />

      <ReceiptScannerModal
        isOpen={isReceiptScannerOpen}
        onClose={() => setIsReceiptScannerOpen(false)}
        onScanComplete={(scannedData) => {
          setPrefillTransactionData({
            type: 'expense',
            description: scannedData.description,
            amount: scannedData.amount,
            date: scannedData.date,
            categoryId: scannedData.categoryId,
            receiptUrl: scannedData.receiptUrl,
            notes: scannedData.notes,
          });
          setIsTransactionModalOpen(true);
        }}
        categories={categories}
        accounts={accounts}
      />

      <BudgetModal
        isOpen={isBudgetModalOpen}
        onClose={() => {
          setIsBudgetModalOpen(false);
          setBudgetToEdit(null);
        }}
        onSave={handleSaveBudget}
        budgetToEdit={budgetToEdit}
        categories={categories}
        currentMonth={currentMonth}
      />

      <AccountModal
        isOpen={isAccountModalOpen}
        onClose={() => {
          setIsAccountModalOpen(false);
          setAccountToEdit(null);
        }}
        onSave={handleSaveAccount}
        accountToEdit={accountToEdit}
      />

      <GoalModal
        isOpen={isGoalModalOpen}
        onClose={() => {
          setIsGoalModalOpen(false);
          setGoalToEdit(null);
        }}
        onSave={handleSaveGoal}
        goalToEdit={goalToEdit}
      />

      <DepositGoalModal
        isOpen={isDepositGoalModalOpen}
        onClose={() => {
          setIsDepositGoalModalOpen(false);
          setGoalForDeposit(null);
        }}
        goal={goalForDeposit}
        onDeposit={handleDepositGoal}
      />

      <CategoryModal
        isOpen={isCategoryModalOpen}
        onClose={() => {
          setIsCategoryModalOpen(false);
          setCategoryToEdit(null);
        }}
        onSave={handleSaveCategory}
        categoryToEdit={categoryToEdit}
      />

      <ReminderModal
        isOpen={isReminderModalOpen}
        onClose={() => {
          setIsReminderModalOpen(false);
          setReminderToEdit(null);
        }}
        onSave={handleSaveReminder}
        reminderToEdit={reminderToEdit}
        categories={categories}
        accounts={accounts}
      />

      <SeriesScopeModal
        isOpen={!!pendingSeriesAction}
        kind={pendingSeriesAction?.kind || 'edit'}
        onChoose={handleSeriesScopeChosen}
        onCancel={() => setPendingSeriesAction(null)}
      />

      <ImportModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        onImport={handleImportTransactions}
        categories={categories}
        accounts={accounts}
        transactions={transactions}
      />

      <DataModal
        isOpen={isDataModalOpen}
        onClose={() => setIsDataModalOpen(false)}
        onRestore={handleRestoreBackup}
        data={{ categories, accounts, transactions, budgets, goals, reminders }}
      />

      <InvoicesModal
        card={accounts.find((a) => a.id === invoiceCardId) || null}
        onClose={() => setInvoiceCardId(null)}
        accounts={accounts}
        transactions={transactions}
        onPay={handlePayInvoice}
      />

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
      />
    </div>
  );
}
