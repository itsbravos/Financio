import { Account, Transaction } from '../types';

export function todayISO(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

/**
 * Pending = not yet paid/received. Transactions saved before the status
 * existed have no flag, so they count as pending only while in the future.
 */
export function isTransactionPending(tx: Transaction, today: string = todayISO()): boolean {
  if (typeof tx.isPaid === 'boolean') return !tx.isPaid;
  return tx.date > today;
}

export function isTransactionOverdue(tx: Transaction, today: string = todayISO()): boolean {
  return isTransactionPending(tx, today) && tx.date < today;
}

/**
 * Applies (sign = 1) or reverts (sign = -1) a transaction on the stored account
 * balances. Credit cards store the amount owed, so money leaving the card
 * raises its balance and money entering it (refund, invoice payment) lowers it.
 */
export function applyTransaction(accounts: Account[], tx: Transaction, sign: 1 | -1 = 1): Account[] {
  const move = (accs: Account[], accountId: string | undefined, cashDelta: number): Account[] =>
    accs.map((a) => {
      if (a.id !== accountId) return a;
      const delta = a.type === 'credit_card' ? -cashDelta : cashDelta;
      return { ...a, balance: a.balance + delta };
    });

  const amount = tx.amount * sign;
  if (tx.type === 'income') return move(accounts, tx.accountId, amount);
  if (tx.type === 'expense') return move(accounts, tx.accountId, -amount);
  if (tx.type === 'transfer' && tx.destinationAccountId) {
    return move(move(accounts, tx.accountId, -amount), tx.destinationAccountId, amount);
  }
  return accounts;
}

/**
 * The stored balance already includes every transaction, future ones too
 * (the forecast). The current balance leaves the pending ones out.
 */
export function getCurrentBalances(accounts: Account[], transactions: Transaction[]): Map<string, number> {
  const today = todayISO();
  const current = transactions
    .filter((tx) => isTransactionPending(tx, today))
    .reduce((accs, tx) => applyTransaction(accs, tx, -1), accounts);
  return new Map(current.map((a) => [a.id, a.balance]));
}
