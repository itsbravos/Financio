import React, { useState } from 'react';
import {
  Search,
  Filter,
  Plus,
  Sparkles,
  Trash2,
  Edit2,
  Repeat,
  Layers,
  FileText,
  X,
  FileUp,
  Download,
  CheckCircle2,
  Clock,
  AlertCircle,
} from 'lucide-react';
import { Transaction, Category, Account, TransactionType } from '../types';
import { formatCurrency, formatDate, getMonthName } from '../utils/formatters';
import { isTransactionOverdue, isTransactionPending, todayISO } from '../utils/balances';
import { downloadFile, transactionsToCsv } from '../utils/exporters';
import { CategoryIcon } from './CategoryIcon';

interface TransactionsViewProps {
  transactions: Transaction[];
  categories: Category[];
  accounts: Account[];
  currentMonth: string;
  onOpenNewTransaction: () => void;
  onOpenReceiptScanner: () => void;
  onEditTransaction: (tx: Transaction) => void;
  onDeleteTransaction: (id: string) => void;
  onTogglePaid: (id: string) => void;
  onOpenImport: () => void;
}

export const TransactionsView: React.FC<TransactionsViewProps> = ({
  transactions,
  categories,
  accounts,
  currentMonth,
  onOpenNewTransaction,
  onOpenReceiptScanner,
  onEditTransaction,
  onDeleteTransaction,
  onTogglePaid,
  onOpenImport,
}) => {
  const [periodFilter, setPeriodFilter] = useState<'month' | 'all'>('month');
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [accountFilter, setAccountFilter] = useState<string>('all');
  const [selectedReceipt, setSelectedReceipt] = useState<string | null>(null);

  // Filter logic
  const today = todayISO();
  const filteredTransactions = transactions.filter((tx) => {
    // Period (month chosen in the top bar)
    if (periodFilter === 'month' && !tx.date.startsWith(currentMonth)) return false;

    // Search
    const matchesSearch =
      tx.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (tx.notes || '').toLowerCase().includes(searchTerm.toLowerCase());

    // Type
    const matchesType = typeFilter === 'all' || tx.type === typeFilter;

    // Category
    const matchesCategory = categoryFilter === 'all' || tx.categoryId === categoryFilter;

    // Account
    const matchesAccount = accountFilter === 'all' || tx.accountId === accountFilter;

    return matchesSearch && matchesType && matchesCategory && matchesAccount;
  });
  // Newest first; ids break ties so the order is stable
  filteredTransactions.sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));

  const pendingTotal = filteredTransactions
    .filter((t) => t.type !== 'transfer' && isTransactionPending(t, today))
    .reduce((acc, t) => acc + (t.type === 'income' ? t.amount : -t.amount), 0);
  const pendingCount = filteredTransactions.filter((t) => isTransactionPending(t, today)).length;

  const handleExportCsv = () => {
    const suffix = periodFilter === 'month' ? currentMonth : 'todos';
    downloadFile(
      `financio-lancamentos-${suffix}.csv`,
      transactionsToCsv(filteredTransactions, categories, accounts),
      'text/csv;charset=utf-8'
    );
  };

  // Calculate totals for current filter view
  const filteredIncome = filteredTransactions
    .filter((t) => t.type === 'income')
    .reduce((acc, t) => acc + t.amount, 0);

  const filteredExpense = filteredTransactions
    .filter((t) => t.type === 'expense')
    .reduce((acc, t) => acc + t.amount, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-fg">
            Lançamentos <span className="text-faint">Financeiros</span>
          </h1>
          <p className="text-xs text-muted">
            Registre, filtre e acompanhe todas as suas receitas, despesas e parcelamentos.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={onOpenImport}
            className="flex items-center gap-2 rounded-full bg-fg/5 border border-line-strong px-4 py-2.5 text-xs font-semibold text-fg hover:bg-fg/10 transition"
          >
            <FileUp className="h-4 w-4" />
            <span>Importar extrato</span>
          </button>
          <button
            onClick={handleExportCsv}
            disabled={filteredTransactions.length === 0}
            title="Exporta os lançamentos listados abaixo"
            className="flex items-center gap-2 rounded-full bg-fg/5 border border-line-strong px-4 py-2.5 text-xs font-semibold text-fg hover:bg-fg/10 transition disabled:opacity-50"
          >
            <Download className="h-4 w-4" />
            <span>Exportar CSV</span>
          </button>
          <button
            onClick={onOpenReceiptScanner}
            className="flex items-center gap-2 rounded-full bg-fg/5 border border-line-strong px-5 py-2.5 text-xs font-semibold text-fg hover:bg-fg/10 transition"
          >
            <Sparkles className="h-4 w-4 text-fg" />
            <span>Escanear Comprovante</span>
          </button>
          <button
            onClick={onOpenNewTransaction}
            className="flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-xs font-semibold text-on-primary hover:bg-primary-hover transition shadow-sm"
          >
            <Plus className="h-4 w-4 stroke-[3]" />
            <span>Novo Lançamento</span>
          </button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="rounded-2xl border border-line bg-surface p-5 shadow-sm space-y-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {/* Period Filter */}
          <div>
            <select
              value={periodFilter}
              onChange={(e) => setPeriodFilter(e.target.value as 'month' | 'all')}
              aria-label="Período"
              className="w-full rounded-xl border border-line-strong bg-canvas py-2.5 px-4 text-xs font-semibold capitalize text-fg focus:border-primary focus:outline-none"
            >
              <option value="month">{getMonthName(currentMonth)}</option>
              <option value="all">Todos os meses</option>
            </select>
          </div>

          {/* Search Input */}
          <div className="relative">
            <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-faint" />
            <input
              type="text"
              placeholder="Buscar por descrição ou notas..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full rounded-xl border border-line-strong bg-fg/5 py-2.5 pl-10 pr-4 text-xs tabular-nums text-fg focus:border-primary focus:outline-none placeholder:text-faint"
            />
          </div>

          {/* Type Filter */}
          <div>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="w-full rounded-xl border border-line-strong bg-canvas py-2.5 px-4 text-xs tabular-nums text-fg focus:border-primary focus:outline-none"
            >
              <option value="all">Todos os Tipos</option>
              <option value="income">Apenas Receitas</option>
              <option value="expense">Apenas Despesas</option>
              <option value="transfer">Apenas Transferências</option>
            </select>
          </div>

          {/* Category Filter */}
          <div>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full rounded-xl border border-line-strong bg-canvas py-2.5 px-4 text-xs tabular-nums text-fg focus:border-primary focus:outline-none"
            >
              <option value="all">Todas as Categorias</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Account Filter */}
          <div>
            <select
              value={accountFilter}
              onChange={(e) => setAccountFilter(e.target.value)}
              className="w-full rounded-xl border border-line-strong bg-canvas py-2.5 px-4 text-xs tabular-nums text-fg focus:border-primary focus:outline-none"
            >
              <option value="all">Todas as Contas</option>
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Filter Summary Stats */}
        <div className="flex flex-wrap items-center justify-between pt-3 border-t border-line text-xs tabular-nums text-muted">
          <span>{filteredTransactions.length} lançamentos</span>
          <div className="flex flex-wrap items-center gap-4">
            {pendingCount > 0 && (
              <span className="text-warning font-bold">
                {pendingCount} pendentes: {formatCurrency(pendingTotal)}
              </span>
            )}
            <span className="text-income font-bold">
              Receitas: {formatCurrency(filteredIncome)}
            </span>
            <span className="text-expense font-bold">
              Despesas: {formatCurrency(filteredExpense)}
            </span>
          </div>
        </div>
      </div>

      {/* Transactions Table / Cards */}
      <div className="rounded-2xl border border-line bg-surface shadow-sm overflow-hidden">
        {filteredTransactions.length === 0 ? (
          <div className="py-16 text-center text-faint">
            <FileText className="mx-auto h-10 w-10 text-fg/20 mb-2" />
            <p className="text-xs font-semibold">
              {periodFilter === 'month'
                ? `Nenhum lançamento em ${getMonthName(currentMonth)} com estes filtros.`
                : 'Nenhum lançamento encontrado.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-fg/5 text-faint uppercase font-semibold text-[11px] tracking-wider">
                <tr>
                  <th className="py-4 px-5">Data</th>
                  <th className="py-4 px-5">Descrição</th>
                  <th className="py-4 px-5">Categoria</th>
                  <th className="py-4 px-5">Conta</th>
                  <th className="py-4 px-5 text-right">Valor</th>
                  <th className="py-4 px-5">Situação</th>
                  <th className="py-4 px-5 text-center">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filteredTransactions.map((tx) => {
                  const cat = categories.find((c) => c.id === tx.categoryId);
                  const acc = accounts.find((a) => a.id === tx.accountId);
                  const subcat = cat?.subcategories.find((s) => s.id === tx.subcategoryId);

                  return (
                    <tr
                      key={tx.id}
                      className="hover:bg-fg/5 transition"
                    >
                      {/* Data */}
                      <td className="py-4 px-5 tabular-nums text-muted font-semibold whitespace-nowrap">
                        {formatDate(tx.date)}
                      </td>

                      {/* Descrição */}
                      <td className="py-4 px-5 font-bold text-fg">
                        <div className="flex flex-col">
                          <div className="flex items-center gap-2">
                            <span>{tx.description}</span>
                            {tx.isRecurring && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-fg/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-fg">
                                <Repeat className="h-3 w-3" />
                                <span>Recorrente</span>
                              </span>
                            )}
                            {tx.totalInstallments && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-fg/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-fg">
                                <Layers className="h-3 w-3" />
                                <span>{tx.currentInstallment}/{tx.totalInstallments}x</span>
                              </span>
                            )}
                          </div>
                          {tx.notes && (
                            <span className="text-xs font-normal text-faint mt-0.5 line-clamp-1">
                              {tx.notes}
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Categoria */}
                      <td className="py-4 px-5 whitespace-nowrap">
                        <span
                          className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold text-white shadow-xs"
                          style={{ backgroundColor: cat?.color || '#6B7280' }}
                        >
                          <CategoryIcon name={cat?.icon || 'Tag'} className="h-3.5 w-3.5" />
                          <span>{cat?.name || 'Outros'}</span>
                          {subcat && <span className="opacity-75 font-normal">› {subcat.name}</span>}
                        </span>
                      </td>

                      {/* Conta */}
                      <td className="py-4 px-5 font-bold text-fg/80 whitespace-nowrap">
                        {acc?.name || 'Conta'}
                      </td>

                      {/* Valor */}
                      <td className="py-4 px-5 text-right tabular-nums font-bold text-sm whitespace-nowrap">
                        <span
                          className={
                            tx.type === 'income'
                              ? 'text-income'
                              : tx.type === 'transfer'
                              ? 'text-primary'
                              : 'text-fg'
                          }
                        >
                          {tx.type === 'income' ? '+' : tx.type === 'transfer' ? '↔' : '-'} {formatCurrency(tx.amount)}
                        </span>
                      </td>

                      {/* Situação */}
                      <td className="py-4 px-5 whitespace-nowrap">
                        {(() => {
                          const pending = isTransactionPending(tx, today);
                          const overdue = isTransactionOverdue(tx, today);
                          const StatusIcon = overdue ? AlertCircle : pending ? Clock : CheckCircle2;
                          const label = overdue
                            ? 'Atrasado'
                            : pending
                            ? 'Pendente'
                            : tx.type === 'income'
                            ? 'Recebido'
                            : 'Pago';
                          return (
                            <button
                              onClick={() => onTogglePaid(tx.id)}
                              title={pending ? 'Marcar como pago' : 'Marcar como pendente'}
                              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition hover:opacity-80 ${
                                overdue
                                  ? 'bg-expense/15 text-expense'
                                  : pending
                                  ? 'bg-warning/15 text-warning'
                                  : 'bg-income/15 text-income'
                              }`}
                            >
                              <StatusIcon className="h-3.5 w-3.5" />
                              <span>{label}</span>
                            </button>
                          );
                        })()}
                      </td>

                      {/* Ações */}
                      <td className="py-4 px-5 text-center whitespace-nowrap">
                        <div className="flex items-center justify-center gap-1">
                          {tx.receiptUrl && (
                            <button
                              onClick={() => setSelectedReceipt(tx.receiptUrl || null)}
                              title="Ver Comprovante"
                              className="rounded-full p-2 text-muted hover:bg-fg/10 hover:text-fg"
                            >
                              <FileText className="h-4 w-4" />
                            </button>
                          )}
                          <button
                            onClick={() => onEditTransaction(tx)}
                            title="Editar"
                            className="rounded-full p-2 text-faint hover:bg-fg/10 hover:text-fg"
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => onDeleteTransaction(tx.id)}
                            title="Excluir"
                            className="rounded-full p-2 text-faint hover:bg-rose-500/20 hover:text-expense"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal image preview */}
      {selectedReceipt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-md">
          <div className="relative max-w-lg rounded-2xl border border-line bg-surface p-6 shadow-xl">
            <button
              onClick={() => setSelectedReceipt(null)}
              className="absolute top-4 right-4 rounded-full bg-fg/10 p-2 text-fg hover:bg-fg/20"
            >
              <X className="h-5 w-5" />
            </button>
            <p className="text-sm font-semibold text-fg mb-4">Comprovante Anexado</p>
            <img src={selectedReceipt} alt="Comprovante" className="max-h-[75vh] w-full rounded-xl object-contain border border-line" />
          </div>
        </div>
      )}
    </div>
  );
};
