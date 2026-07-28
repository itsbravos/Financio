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
  resetToInitialData,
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

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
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


  // Update Account Balances Helper
  const updateAccountBalance = (
    accs: Account[],
    accountId: string,
    deltaAmount: number,
    isCreditCard: boolean
  ): Account[] => {
    return accs.map((a) => {
      if (a.id === accountId) {
        if (isCreditCard) {
          // For credit card, balance represents invoice amount (stored as negative or debt)
          return { ...a, balance: a.balance - deltaAmount };
        }
        return { ...a, balance: a.balance + deltaAmount };
      }
      return a;
    });
  };

  // Save Transaction Handler
  const handleSaveTransaction = (
    txData: Omit<Transaction, 'id'>,
    idToUpdate?: string
  ) => {
    let newTransactions = [...transactions];
    let updatedAccounts = [...accounts];

    if (idToUpdate) {
      // Revert old transaction effect on account balance
      const oldTx = transactions.find((t) => t.id === idToUpdate);
      if (oldTx) {
        const oldAccount = accounts.find((a) => a.id === oldTx.accountId);
        const isCredit = oldAccount?.type === 'credit_card';
        if (oldTx.type === 'income') {
          updatedAccounts = updateAccountBalance(updatedAccounts, oldTx.accountId, -oldTx.amount, false);
        } else if (oldTx.type === 'expense') {
          updatedAccounts = updateAccountBalance(updatedAccounts, oldTx.accountId, oldTx.amount, isCredit);
        } else if (oldTx.type === 'transfer' && oldTx.destinationAccountId) {
          updatedAccounts = updateAccountBalance(updatedAccounts, oldTx.accountId, oldTx.amount, false);
          updatedAccounts = updateAccountBalance(updatedAccounts, oldTx.destinationAccountId, -oldTx.amount, false);
        }
      }

      newTransactions = newTransactions.filter((t) => t.id !== idToUpdate);
    }

    // Handle Installments Generation if installment > 1
    if (txData.totalInstallments && txData.totalInstallments > 1) {
      const perInstallmentAmount = txData.amount / txData.totalInstallments;
      const [initYear, initMonth, initDay] = txData.date.split('-').map(Number);

      const generatedTxs: Transaction[] = [];

      for (let i = 1; i <= txData.totalInstallments; i++) {
        const installmentDate = new Date(initYear, initMonth - 1 + (i - 1), initDay);
        const year = installmentDate.getFullYear();
        const month = String(installmentDate.getMonth() + 1).padStart(2, '0');
        const day = String(installmentDate.getDate()).padStart(2, '0');
        const dateStr = `${year}-${month}-${day}`;

        const newTx: Transaction = {
          ...txData,
          id: idToUpdate && i === 1 ? idToUpdate : `tx-${Date.now()}-${i}`,
          amount: parseFloat(perInstallmentAmount.toFixed(2)),
          date: dateStr,
          description: `${txData.description} (${i}/${txData.totalInstallments}x)`,
          currentInstallment: i,
        };

        generatedTxs.push(newTx);

        // Update account balance for current installment
        const targetAcc = updatedAccounts.find((a) => a.id === txData.accountId);
        const isCredit = targetAcc?.type === 'credit_card';
        if (txData.type === 'expense') {
          updatedAccounts = updateAccountBalance(updatedAccounts, txData.accountId, -perInstallmentAmount, isCredit);
        }
      }

      newTransactions = [...generatedTxs, ...newTransactions];
    } else {
      // Single transaction
      const newTx: Transaction = {
        ...txData,
        id: idToUpdate || `tx-${Date.now()}`,
      };

      newTransactions = [newTx, ...newTransactions];

      // Apply account balance effect
      const targetAcc = updatedAccounts.find((a) => a.id === txData.accountId);
      const isCredit = targetAcc?.type === 'credit_card';

      if (txData.type === 'income') {
        updatedAccounts = updateAccountBalance(updatedAccounts, txData.accountId, txData.amount, false);
      } else if (txData.type === 'expense') {
        updatedAccounts = updateAccountBalance(updatedAccounts, txData.accountId, -txData.amount, isCredit);
      } else if (txData.type === 'transfer' && txData.destinationAccountId) {
        updatedAccounts = updateAccountBalance(updatedAccounts, txData.accountId, -txData.amount, false);
        updatedAccounts = updateAccountBalance(updatedAccounts, txData.destinationAccountId, txData.amount, false);
      }
    }

    if (currentUser) {
      for (const tx of newTransactions) {
        saveTransactionToFirestore(currentUser.uid, tx);
      }
      for (const acc of updatedAccounts) {
        saveAccountToFirestore(currentUser.uid, acc);
      }
    } else {
      setTransactions(newTransactions);
      saveTransactions(newTransactions);

      setAccounts(updatedAccounts);
      saveAccounts(updatedAccounts);
    }

    setTransactionToEdit(null);
    setPrefillTransactionData(null);
  };

  // Delete Transaction Handler
  const handleDeleteTransaction = (id: string) => {
    const tx = transactions.find((t) => t.id === id);
    let updatedAccounts = [...accounts];

    if (tx) {
      const targetAcc = accounts.find((a) => a.id === tx.accountId);
      const isCredit = targetAcc?.type === 'credit_card';

      if (tx.type === 'income') {
        updatedAccounts = updateAccountBalance(updatedAccounts, tx.accountId, -tx.amount, false);
      } else if (tx.type === 'expense') {
        updatedAccounts = updateAccountBalance(updatedAccounts, tx.accountId, tx.amount, isCredit);
      } else if (tx.type === 'transfer' && tx.destinationAccountId) {
        updatedAccounts = updateAccountBalance(updatedAccounts, tx.accountId, tx.amount, false);
        updatedAccounts = updateAccountBalance(updatedAccounts, tx.destinationAccountId, -tx.amount, false);
      }
    }

    if (currentUser) {
      deleteTransactionFromFirestore(currentUser.uid, id);
      if (tx) {
        for (const acc of updatedAccounts) {
          saveAccountToFirestore(currentUser.uid, acc);
        }
      }
    } else {
      if (tx) {
        setAccounts(updatedAccounts);
        saveAccounts(updatedAccounts);
      }
      const filtered = transactions.filter((t) => t.id !== id);
      setTransactions(filtered);
      saveTransactions(filtered);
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

  // Reset Demo Data
  const handleResetData = () => {
    if (window.confirm('Deseja restaurar os dados de exemplo padrão?')) {
      const reset = resetToInitialData();
      setCategories(reset.categories);
      setAccounts(reset.accounts);
      setTransactions(reset.transactions);
      setBudgets(reset.budgets);
      setGoals(reset.goals);
      setReminders(reset.reminders || []);
    }
  };

  // 1. Loading State
  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0A0A0A] text-white">
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-3xl bg-gradient-to-tr from-[#818CF8] to-[#6366F1] text-black font-black text-2xl shadow-xl shadow-[#818CF8]/30 animate-pulse">
            $
          </div>
          <div>
            <h2 className="text-sm font-black uppercase tracking-widest text-white">
              Carregando Finanças
            </h2>
            <p className="text-[11px] text-white/40 mt-1">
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
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 antialiased dark:bg-slate-950 dark:text-slate-100 pb-16">
      {/* Top Header & Navigation */}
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
        onResetData={handleResetData}
        currentUser={currentUser}
        onOpenAuthModal={() => setIsAuthModalOpen(true)}
        onSignOut={handleSignOut}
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
            onDeleteTransaction={handleDeleteTransaction}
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
        onSave={handleSaveTransaction}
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

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
      />
    </div>
  );
}
