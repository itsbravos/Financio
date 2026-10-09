import { Account, Transaction } from '../types';
import { todayISO } from './balances';

export const DEFAULT_CLOSING_DAY = 22;
export const DEFAULT_DUE_DAY = 5;

export type InvoiceStatus = 'paid' | 'closed' | 'open' | 'future';

export interface Invoice {
  key: string; // YYYY-MM of the closing date
  closingDate: string; // YYYY-MM-DD
  dueDate: string; // YYYY-MM-DD
  total: number;
  paid: number;
  remaining: number;
  status: InvoiceStatus;
  items: Transaction[];
}

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

function clampDay(year: number, monthIndex: number, day: number): Date {
  const lastDay = new Date(year, monthIndex + 1, 0).getDate();
  return new Date(year, monthIndex, Math.min(day, lastDay));
}

function toISO(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Purchases made on the closing day or later fall on the next invoice. */
export function getInvoiceKey(date: string, closingDay: number): string {
  const [year, month, day] = date.split('-').map(Number);
  const closing = new Date(year, month - 1 + (day >= closingDay ? 1 : 0), 1);
  return `${closing.getFullYear()}-${pad(closing.getMonth() + 1)}`;
}

export function getInvoiceDates(key: string, closingDay: number, dueDay: number) {
  const [year, month] = key.split('-').map(Number);
  const closingDate = clampDay(year, month - 1, closingDay);
  // Due day earlier than (or equal to) the closing day means it is due the month after
  const dueDate = clampDay(year, month - 1 + (dueDay > closingDay ? 0 : 1), dueDay);
  return { closingDate: toISO(closingDate), dueDate: toISO(dueDate) };
}

export function buildInvoices(card: Account, transactions: Transaction[]): Invoice[] {
  const closingDay = card.closingDay || DEFAULT_CLOSING_DAY;
  const dueDay = card.dueDay || DEFAULT_DUE_DAY;
  const today = todayISO();
  const currentKey = getInvoiceKey(today, closingDay);

  const totals = new Map<string, { total: number; paid: number; items: Transaction[] }>();
  const bucket = (key: string) => {
    if (!totals.has(key)) totals.set(key, { total: 0, paid: 0, items: [] });
    return totals.get(key)!;
  };

  for (const tx of transactions) {
    if (tx.accountId === card.id && tx.type !== 'transfer') {
      const entry = bucket(getInvoiceKey(tx.date, closingDay));
      entry.total += tx.type === 'expense' ? tx.amount : -tx.amount;
      entry.items.push(tx);
    } else if (tx.type === 'transfer' && tx.destinationAccountId === card.id && tx.invoiceKey) {
      bucket(tx.invoiceKey).paid += tx.amount;
    }
  }
  bucket(currentKey);

  return Array.from(totals.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, entry]) => {
      const total = Math.round(entry.total * 100) / 100;
      const paid = Math.round(entry.paid * 100) / 100;
      const remaining = Math.max(0, Math.round((total - paid) * 100) / 100);
      let status: InvoiceStatus;
      if (total > 0 && remaining === 0) status = 'paid';
      else if (key < currentKey) status = 'closed';
      else if (key === currentKey) status = 'open';
      else status = 'future';
      return {
        key,
        ...getInvoiceDates(key, closingDay, dueDay),
        total,
        paid,
        remaining,
        status,
        items: entry.items.sort((a, b) => a.date.localeCompare(b.date)),
      };
    });
}
