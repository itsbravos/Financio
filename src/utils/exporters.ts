import { Account, Budget, Category, Goal, Reminder, Transaction } from '../types';
import { formatDate } from './formatters';
import { isTransactionPending } from './balances';

export interface BackupData {
  app: 'financio';
  version: 1;
  exportedAt: string;
  categories: Category[];
  accounts: Account[];
  transactions: Transaction[];
  budgets: Budget[];
  goals: Goal[];
  reminders: Reminder[];
}

export function downloadFile(fileName: string, content: string, mimeType: string): void {
  const url = URL.createObjectURL(new Blob([content], { type: mimeType }));
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function csvCell(value: string | number): string {
  let text = String(value);
  // Stop spreadsheets from running a cell that starts with a formula character
  if (/^[=+\-@\t\r]/.test(text) && !/^-?\d+(,\d+)?$/.test(text)) text = `'${text}`;
  return /[";\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/** Semicolon-separated with BOM and decimal comma, which is what Excel in pt-BR opens correctly. */
export function transactionsToCsv(transactions: Transaction[], categories: Category[], accounts: Account[]): string {
  const typeLabel = { income: 'Receita', expense: 'Despesa', transfer: 'Transferência' };
  const header = ['Data', 'Descrição', 'Tipo', 'Categoria', 'Subcategoria', 'Conta', 'Conta de destino', 'Valor', 'Situação', 'Observações'];

  const rows = transactions.map((tx) => {
    const cat = categories.find((c) => c.id === tx.categoryId);
    const sub = cat?.subcategories.find((s) => s.id === tx.subcategoryId);
    const signed = tx.type === 'expense' ? -tx.amount : tx.amount;
    return [
      formatDate(tx.date),
      tx.description,
      typeLabel[tx.type],
      tx.type === 'transfer' ? '' : cat?.name || '',
      sub?.name || '',
      accounts.find((a) => a.id === tx.accountId)?.name || '',
      accounts.find((a) => a.id === tx.destinationAccountId)?.name || '',
      signed.toFixed(2).replace('.', ','),
      isTransactionPending(tx) ? 'Pendente' : 'Pago',
      tx.notes || '',
    ]
      .map(csvCell)
      .join(';');
  });

  return '﻿' + [header.join(';'), ...rows].join('\r\n');
}

export function buildBackup(data: Omit<BackupData, 'app' | 'version' | 'exportedAt'>): string {
  const backup: BackupData = { app: 'financio', version: 1, exportedAt: new Date().toISOString(), ...data };
  return JSON.stringify(backup, null, 2);
}

/** Returns the backup if the file looks like one exported by this app, otherwise null. */
export function parseBackup(text: string): BackupData | null {
  try {
    const data = JSON.parse(text);
    const lists = ['categories', 'accounts', 'transactions', 'budgets', 'goals', 'reminders'];
    if (data?.app !== 'financio' || !lists.every((key) => Array.isArray(data[key]))) return null;
    const hasIds = lists.every((key) => data[key].every((item: any) => item && typeof item.id === 'string'));
    return hasIds ? (data as BackupData) : null;
  } catch {
    return null;
  }
}
