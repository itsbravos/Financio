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
  Calendar,
  X,
} from 'lucide-react';
import { Transaction, Category, Account, TransactionType } from '../types';
import { formatCurrency, formatDate } from '../utils/formatters';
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
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [accountFilter, setAccountFilter] = useState<string>('all');
  const [selectedReceipt, setSelectedReceipt] = useState<string | null>(null);

  // Filter logic
  const filteredTransactions = transactions.filter((tx) => {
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
          <h1 className="text-3xl sm:text-4xl font-black uppercase tracking-tight text-white">
            Lançamentos <span className="text-white/40">Financeiros</span>
          </h1>
          <p className="text-xs text-white/50">
            Registre, filtre e acompanhe todas as suas receitas, despesas e parcelamentos.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={onOpenReceiptScanner}
            className="flex items-center gap-2 rounded-full bg-white/5 border border-white/15 px-5 py-2.5 text-[11px] font-black uppercase tracking-wider text-white hover:bg-white/10 transition"
          >
            <Sparkles className="h-4 w-4 text-white" />
            <span>Escanear Comprovante</span>
          </button>
          <button
            onClick={onOpenNewTransaction}
            className="flex items-center gap-2 rounded-full bg-white px-6 py-2.5 text-[11px] font-black uppercase tracking-widest text-black hover:bg-slate-200 transition shadow-md"
          >
            <Plus className="h-4 w-4 stroke-[3]" />
            <span>Novo Lançamento</span>
          </button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="rounded-3xl border border-white/10 bg-[#121212] p-5 shadow-md space-y-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {/* Search Input */}
          <div className="relative">
            <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-white/40" />
            <input
              type="text"
              placeholder="Buscar por descrição ou notas..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full rounded-2xl border border-white/15 bg-white/5 py-2.5 pl-10 pr-4 text-xs font-mono text-white focus:border-white focus:outline-none placeholder:text-white/30"
            />
          </div>

          {/* Type Filter */}
          <div>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="w-full rounded-2xl border border-white/15 bg-[#0A0A0A] py-2.5 px-4 text-xs font-mono text-white focus:border-white focus:outline-none"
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
              className="w-full rounded-2xl border border-white/15 bg-[#0A0A0A] py-2.5 px-4 text-xs font-mono text-white focus:border-white focus:outline-none"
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
              className="w-full rounded-2xl border border-white/15 bg-[#0A0A0A] py-2.5 px-4 text-xs font-mono text-white focus:border-white focus:outline-none"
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
        <div className="flex flex-wrap items-center justify-between pt-3 border-t border-white/10 text-xs font-mono text-white/50">
          <span>{filteredTransactions.length} lançamentos</span>
          <div className="flex items-center gap-4">
            <span className="text-[#4ADE80] font-bold">
              Receitas: {formatCurrency(filteredIncome)}
            </span>
            <span className="text-[#F87171] font-bold">
              Despesas: {formatCurrency(filteredExpense)}
            </span>
          </div>
        </div>
      </div>

      {/* Transactions Table / Cards */}
      <div className="rounded-3xl border border-white/10 bg-[#121212] shadow-md overflow-hidden">
        {filteredTransactions.length === 0 ? (
          <div className="py-16 text-center text-white/30">
            <FileText className="mx-auto h-10 w-10 text-white/20 mb-2" />
            <p className="text-xs font-black uppercase tracking-widest">Nenhum lançamento encontrado.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-white/5 text-white/40 uppercase font-black text-[10px] tracking-[0.2em]">
                <tr>
                  <th className="py-4 px-5">Data</th>
                  <th className="py-4 px-5">Descrição</th>
                  <th className="py-4 px-5">Categoria</th>
                  <th className="py-4 px-5">Conta</th>
                  <th className="py-4 px-5 text-right">Valor</th>
                  <th className="py-4 px-5 text-center">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredTransactions.map((tx) => {
                  const cat = categories.find((c) => c.id === tx.categoryId);
                  const acc = accounts.find((a) => a.id === tx.accountId);
                  const subcat = cat?.subcategories.find((s) => s.id === tx.subcategoryId);

                  return (
                    <tr
                      key={tx.id}
                      className="hover:bg-white/5 transition"
                    >
                      {/* Data */}
                      <td className="py-4 px-5 font-mono text-white/60 font-semibold whitespace-nowrap">
                        {formatDate(tx.date)}
                      </td>

                      {/* Descrição */}
                      <td className="py-4 px-5 font-bold text-white">
                        <div className="flex flex-col">
                          <div className="flex items-center gap-2">
                            <span>{tx.description}</span>
                            {tx.isRecurring && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2 py-0.5 text-[9px] font-black uppercase tracking-wider text-white">
                                <Repeat className="h-3 w-3" />
                                <span>Recorrente</span>
                              </span>
                            )}
                            {tx.totalInstallments && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2 py-0.5 text-[9px] font-black uppercase tracking-wider text-white">
                                <Layers className="h-3 w-3" />
                                <span>{tx.currentInstallment}/{tx.totalInstallments}x</span>
                              </span>
                            )}
                          </div>
                          {tx.notes && (
                            <span className="text-[11px] font-normal text-white/40 mt-0.5 line-clamp-1">
                              {tx.notes}
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Categoria */}
                      <td className="py-4 px-5 whitespace-nowrap">
                        <span
                          className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold text-white shadow-xs"
                          style={{ backgroundColor: cat?.color || '#6B7280' }}
                        >
                          <CategoryIcon name={cat?.icon || 'Tag'} className="h-3.5 w-3.5" />
                          <span>{cat?.name || 'Outros'}</span>
                          {subcat && <span className="opacity-75 font-normal">› {subcat.name}</span>}
                        </span>
                      </td>

                      {/* Conta */}
                      <td className="py-4 px-5 font-bold text-white/70 whitespace-nowrap">
                        {acc?.name || 'Conta'}
                      </td>

                      {/* Valor */}
                      <td className="py-4 px-5 text-right font-mono font-bold text-sm whitespace-nowrap">
                        <span
                          className={
                            tx.type === 'income'
                              ? 'text-[#4ADE80]'
                              : tx.type === 'transfer'
                              ? 'text-indigo-300'
                              : 'text-white'
                          }
                        >
                          {tx.type === 'income' ? '+' : tx.type === 'transfer' ? '↔' : '-'} {formatCurrency(tx.amount)}
                        </span>
                      </td>

                      {/* Ações */}
                      <td className="py-4 px-5 text-center whitespace-nowrap">
                        <div className="flex items-center justify-center gap-1">
                          {tx.receiptUrl && (
                            <button
                              onClick={() => setSelectedReceipt(tx.receiptUrl || null)}
                              title="Ver Comprovante"
                              className="rounded-full p-2 text-white/60 hover:bg-white/10 hover:text-white"
                            >
                              <FileText className="h-4 w-4" />
                            </button>
                          )}
                          <button
                            onClick={() => onEditTransaction(tx)}
                            title="Editar"
                            className="rounded-full p-2 text-white/40 hover:bg-white/10 hover:text-white"
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => onDeleteTransaction(tx.id)}
                            title="Excluir"
                            className="rounded-full p-2 text-white/40 hover:bg-rose-500/20 hover:text-[#F87171]"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
          <div className="relative max-w-lg rounded-3xl border border-white/10 bg-[#121212] p-6 shadow-2xl">
            <button
              onClick={() => setSelectedReceipt(null)}
              className="absolute top-4 right-4 rounded-full bg-white/10 p-2 text-white hover:bg-white/20"
            >
              <X className="h-5 w-5" />
            </button>
            <p className="text-sm font-black uppercase tracking-wider text-white mb-4">Comprovante Anexado</p>
            <img src={selectedReceipt} alt="Comprovante" className="max-h-[75vh] w-full rounded-2xl object-contain border border-white/10" />
          </div>
        </div>
      )}
    </div>
  );
};
