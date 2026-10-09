import {
  db,
  doc,
  setDoc,
  getDoc,
  collection,
  query,
  where,
  getDocs,
  deleteDoc,
  onSnapshot,
} from '../lib/firebase';
import { Category, Account, Transaction, Budget, Goal, Reminder } from '../types';
import { INITIAL_CATEGORIES } from '../data/initialData';

export interface UserDataState {
  categories: Category[];
  accounts: Account[];
  transactions: Transaction[];
  budgets: Budget[];
  goals: Goal[];
  reminders: Reminder[];
}

/**
 * Removes undefined fields recursively so Firestore setDoc does not throw errors
 */
function cleanForFirestore<T extends Record<string, any>>(obj: T): Record<string, any> {
  const clean: Record<string, any> = {};
  for (const [key, value] of Object.entries(obj)) {
    if (value !== undefined) {
      if (Array.isArray(value)) {
        clean[key] = value.map((item) =>
          typeof item === 'object' && item !== null ? cleanForFirestore(item) : item
        );
      } else if (value !== null && typeof value === 'object') {
        clean[key] = cleanForFirestore(value);
      } else {
        clean[key] = value;
      }
    }
  }
  return clean;
}

/**
 * Ensures user document exists and initializes demo data if collections are empty.
 */
export async function initializeUserData(userId: string, email?: string, displayName?: string) {
  try {
    const userDocRef = doc(db, 'users', userId);
    const userDoc = await getDoc(userDocRef);

    if (!userDoc.exists()) {
      await setDoc(
        userDocRef,
        cleanForFirestore({
          email: email || '',
          displayName: displayName || email?.split('@')[0] || 'Usuário',
          createdAt: new Date().toISOString(),
        })
      );
    }

    // Check if user has categories
    const catQuery = query(collection(db, 'categories'), where('userId', '==', userId));
    const catSnap = await getDocs(catQuery);

    if (catSnap.empty) {
      // Seed only the default category taxonomy; accounts, transactions,
      // budgets, goals and reminders start empty for new users.
      for (const cat of INITIAL_CATEGORIES) {
        await setDoc(
          doc(db, 'categories', `${userId}_${cat.id}`),
          cleanForFirestore({
            ...cat,
            id: cat.id,
            userId,
          })
        );
      }
    }
  } catch (err) {
    console.error('Error initializing Firestore user data:', err);
  }
}

/**
 * Real-time listener for all user entities in Firestore
 */
export function subscribeToUserData(
  userId: string,
  onUpdate: (data: UserDataState) => void
) {
  let categories: Category[] = [];
  let accounts: Account[] = [];
  let transactions: Transaction[] = [];
  let budgets: Budget[] = [];
  let goals: Goal[] = [];
  let reminders: Reminder[] = [];

  const update = () => {
    onUpdate({ categories, accounts, transactions, budgets, goals, reminders });
  };

  const unsubCategories = onSnapshot(
    query(collection(db, 'categories'), where('userId', '==', userId)),
    (snapshot) => {
      categories = snapshot.docs.map((doc) => {
        const data = doc.data();
        return {
          id: data.id || doc.id,
          name: data.name,
          type: data.type,
          color: data.color,
          icon: data.icon,
          subcategories: data.subcategories || [],
        } as Category;
      });
      update();
    }
  );

  const unsubAccounts = onSnapshot(
    query(collection(db, 'accounts'), where('userId', '==', userId)),
    (snapshot) => {
      accounts = snapshot.docs.map((doc) => {
        const data = doc.data();
        return {
          id: data.id || doc.id,
          name: data.name,
          type: data.type,
          balance: Number(data.balance || 0),
          color: data.color,
          icon: data.icon,
          currency: data.currency || 'BRL',
          closingDay: data.closingDay,
          dueDay: data.dueDay,
          creditLimit: data.creditLimit ? Number(data.creditLimit) : undefined,
        } as Account;
      });
      update();
    }
  );

  const unsubTransactions = onSnapshot(
    query(collection(db, 'transactions'), where('userId', '==', userId)),
    (snapshot) => {
      transactions = snapshot.docs.map((doc) => {
        const data = doc.data();
        return {
          id: data.id || doc.id,
          description: data.description,
          amount: Number(data.amount || 0),
          type: data.type,
          date: data.date,
          categoryId: data.categoryId,
          subcategoryId: data.subcategoryId,
          accountId: data.accountId,
          destinationAccountId: data.destinationAccountId,
          currency: data.currency || 'BRL',
          isPaid: typeof data.isPaid === 'boolean' ? data.isPaid : undefined,
          seriesId: data.seriesId,
          invoiceKey: data.invoiceKey,
          receiptUrl: data.receiptUrl,
          isRecurring: Boolean(data.isRecurring),
          recurrenceFrequency: data.recurrenceFrequency,
          recurrenceEndDate: data.recurrenceEndDate,
          currentInstallment: data.currentInstallment,
          totalInstallments: data.totalInstallments,
          notes: data.notes,
        } as Transaction;
      });
      update();
    }
  );

  const unsubBudgets = onSnapshot(
    query(collection(db, 'budgets'), where('userId', '==', userId)),
    (snapshot) => {
      budgets = snapshot.docs.map((doc) => {
        const data = doc.data();
        return {
          id: data.id || doc.id,
          categoryId: data.categoryId,
          month: data.month,
          limit: Number(data.limit || 0),
        } as Budget;
      });
      update();
    }
  );

  const unsubGoals = onSnapshot(
    query(collection(db, 'goals'), where('userId', '==', userId)),
    (snapshot) => {
      goals = snapshot.docs.map((doc) => {
        const data = doc.data();
        return {
          id: data.id || doc.id,
          title: data.title,
          targetAmount: Number(data.targetAmount || 0),
          currentAmount: Number(data.currentAmount || 0),
          targetDate: data.targetDate,
          color: data.color,
          icon: data.icon,
          accountType: data.accountType,
          accountId: data.accountId,
          currency: data.currency || 'BRL',
          notes: data.notes,
        } as Goal;
      });
      update();
    }
  );

  const unsubReminders = onSnapshot(
    query(collection(db, 'reminders'), where('userId', '==', userId)),
    (snapshot) => {
      reminders = snapshot.docs.map((doc) => {
        const data = doc.data();
        return {
          id: data.id || doc.id,
          title: data.title,
          amount: Number(data.amount || 0),
          type: data.type,
          dueDate: data.dueDate,
          categoryId: data.categoryId,
          accountId: data.accountId,
          currency: data.currency || 'BRL',
          isPaid: Boolean(data.isPaid),
          reminderDaysBefore: data.reminderDaysBefore,
          recurrence: data.recurrence,
          notes: data.notes,
        } as Reminder;
      });
      update();
    }
  );

  return () => {
    unsubCategories();
    unsubAccounts();
    unsubTransactions();
    unsubBudgets();
    unsubGoals();
    unsubReminders();
  };
}

// Firestore Entity Mutations
export async function saveCategoryToFirestore(userId: string, category: Category) {
  const docRef = doc(db, 'categories', `${userId}_${category.id}`);
  await setDoc(docRef, cleanForFirestore({ ...category, userId }));
}

export async function deleteCategoryFromFirestore(userId: string, categoryId: string) {
  await deleteDoc(doc(db, 'categories', `${userId}_${categoryId}`));
}

export async function saveAccountToFirestore(userId: string, account: Account) {
  const docRef = doc(db, 'accounts', `${userId}_${account.id}`);
  await setDoc(docRef, cleanForFirestore({ ...account, userId }));
}

export async function deleteAccountFromFirestore(userId: string, accountId: string) {
  await deleteDoc(doc(db, 'accounts', `${userId}_${accountId}`));
}

export async function saveTransactionToFirestore(userId: string, transaction: Transaction) {
  const docRef = doc(db, 'transactions', `${userId}_${transaction.id}`);
  await setDoc(docRef, cleanForFirestore({ ...transaction, userId }));
}

export async function deleteTransactionFromFirestore(userId: string, transactionId: string) {
  await deleteDoc(doc(db, 'transactions', `${userId}_${transactionId}`));
}

export async function saveBudgetToFirestore(userId: string, budget: Budget) {
  const docRef = doc(db, 'budgets', `${userId}_${budget.id}`);
  await setDoc(docRef, cleanForFirestore({ ...budget, userId }));
}

export async function deleteBudgetFromFirestore(userId: string, budgetId: string) {
  await deleteDoc(doc(db, 'budgets', `${userId}_${budgetId}`));
}

export async function saveGoalToFirestore(userId: string, goal: Goal) {
  const docRef = doc(db, 'goals', `${userId}_${goal.id}`);
  await setDoc(docRef, cleanForFirestore({ ...goal, userId }));
}

export async function deleteGoalFromFirestore(userId: string, goalId: string) {
  await deleteDoc(doc(db, 'goals', `${userId}_${goalId}`));
}

export async function saveReminderToFirestore(userId: string, reminder: Reminder) {
  const docRef = doc(db, 'reminders', `${userId}_${reminder.id}`);
  await setDoc(docRef, cleanForFirestore({ ...reminder, userId }));
}

export async function deleteReminderFromFirestore(userId: string, reminderId: string) {
  await deleteDoc(doc(db, 'reminders', `${userId}_${reminderId}`));
}
