import React from 'react';
import { Target, Plus, AlertTriangle, CheckCircle2, ShieldAlert, Edit2, Trash2 } from 'lucide-react';
import { Budget, Category, Transaction } from '../types';
import { formatCurrency, getMonthName } from '../utils/formatters';
import { CategoryIcon } from './CategoryIcon';

interface BudgetsViewProps {
  budgets: Budget[];
  categories: Category[];
  transactions: Transaction[];
  currentMonth: string;
  onOpenBudgetModal: (budget?: Budget) => void;
  onDeleteBudget: (id: string) => void;
}

export const BudgetsView: React.FC<BudgetsViewProps> = ({
  budgets,
  categories,
  transactions,
  currentMonth,
  onOpenBudgetModal,
  onDeleteBudget,
}) => {
  const monthBudgets = budgets.filter((b) => b.month === currentMonth);
  const monthTransactions = transactions.filter((t) => t.date.startsWith(currentMonth));

  // Calculate totals
  const totalBudgeted = monthBudgets.reduce((acc, b) => acc + b.limit, 0);

  const budgetedCategoryIds = new Set(monthBudgets.map((b) => b.categoryId));
  const totalSpentInBudgetedCategories = monthTransactions
    .filter((t) => t.type === 'expense' && budgetedCategoryIds.has(t.categoryId))
    .reduce((acc, t) => acc + t.amount, 0);

  const totalRemainingBudget = totalBudgeted - totalSpentInBudgetedCategories;

  // Find categories over limit or near limit (>80%)
  const budgetAlerts = monthBudgets
    .map((b) => {
      const cat = categories.find((c) => c.id === b.categoryId);
      const spent = monthTransactions
        .filter((t) => t.type === 'expense' && t.categoryId === b.categoryId)
        .reduce((acc, t) => acc + t.amount, 0);
      const percentage = Math.round((spent / b.limit) * 100);

      return {
        id: b.id,
        categoryName: cat?.name || 'Categoria',
        spent,
        limit: b.limit,
        percentage,
      };
    })
    .filter((item) => item.percentage >= 80);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl sm:text-4xl font-black uppercase tracking-tight text-white">
            Orçamento <span className="text-white/40">({getMonthName(currentMonth)})</span>
          </h1>
          <p className="text-xs text-white/50">
            Defina e monitore os limites de gastos por categoria para manter o controle total.
          </p>
        </div>

        <button
          onClick={() => onOpenBudgetModal()}
          className="flex items-center gap-2 rounded-full bg-white px-6 py-2.5 text-[11px] font-black uppercase tracking-widest text-black hover:bg-slate-200 transition shadow-md"
        >
          <Plus className="h-4 w-4 stroke-[3]" />
          <span>Definir Teto de Gastos</span>
        </button>
      </div>

      {/* Alert Banner if any category > 80% */}
      {budgetAlerts.length > 0 && (
        <div className="rounded-3xl border border-amber-500/30 bg-amber-500/10 p-5 text-amber-200">
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-black uppercase tracking-wider text-amber-300">
                Atenção ao Orçamento! {budgetAlerts.length} categoria(s) perto do limite ou estouradas:
              </p>
              <ul className="mt-2 space-y-1 text-xs font-mono">
                {budgetAlerts.map((a) => (
                  <li key={a.id} className="flex items-center gap-2">
                    <span className="font-bold">• {a.categoryName}:</span>
                    <span>
                      {a.percentage}% utilizado ({formatCurrency(a.spent)} de {formatCurrency(a.limit)})
                    </span>
                    {a.percentage >= 100 && (
                      <span className="rounded-full bg-[#F87171] px-2 py-0.5 text-[9px] font-black text-black">
                        ULTRAPASSADO
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Budget Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-white/10 bg-[#121212] p-6 shadow-md">
          <span className="text-[11px] font-black uppercase tracking-[0.25em] text-white/40">Total Orçado</span>
          <p className="mt-3 text-3xl font-mono font-bold text-white">
            {formatCurrency(totalBudgeted)}
          </p>
          <p className="mt-1 text-[10px] font-black uppercase tracking-wider text-white/30">Limites cadastrados</p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#121212] p-6 shadow-md">
          <span className="text-[11px] font-black uppercase tracking-[0.25em] text-white/40">Total Consumido</span>
          <p className="mt-3 text-3xl font-mono font-bold text-[#F87171]">
            {formatCurrency(totalSpentInBudgetedCategories)}
          </p>
          <p className="mt-1 text-[10px] font-black uppercase tracking-wider text-white/30">
            {totalBudgeted > 0
              ? `${Math.round((totalSpentInBudgetedCategories / totalBudgeted) * 100)}% consumido`
              : '0%'}
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#121212] p-6 shadow-md">
          <span className="text-[11px] font-black uppercase tracking-[0.25em] text-white/40">Saldo Disponível</span>
          <p
            className={`mt-3 text-3xl font-mono font-bold ${
              totalRemainingBudget >= 0 ? 'text-[#4ADE80]' : 'text-[#F87171]'
            }`}
          >
            {formatCurrency(totalRemainingBudget)}
          </p>
          <p className="mt-1 text-[10px] font-black uppercase tracking-wider text-white/30">
            Restante livre para gastar
          </p>
        </div>
      </div>

      {/* Category Budget Cards Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {monthBudgets.length === 0 ? (
          <div className="col-span-full rounded-3xl border border-white/10 bg-[#121212] py-16 text-center text-white/30">
            <Target className="mx-auto h-10 w-10 text-white/20 mb-2" />
            <p className="text-xs font-black uppercase tracking-widest">Nenhum limite de orçamento configurado.</p>
            <p className="text-xs text-white/40 mt-1">Clique em "Definir Teto de Gastos" para criar um orçamento.</p>
          </div>
        ) : (
          monthBudgets.map((b) => {
            const cat = categories.find((c) => c.id === b.categoryId);
            const spent = monthTransactions
              .filter((t) => t.type === 'expense' && t.categoryId === b.categoryId)
              .reduce((acc, t) => acc + t.amount, 0);

            const percentage = Math.round((spent / b.limit) * 100);
            const remaining = b.limit - spent;

            let statusLabel = 'Saudável';
            let statusBadge = 'bg-emerald-500/10 text-[#4ADE80] border border-[#4ADE80]/30';
            let barColor = 'bg-white';

            if (percentage >= 100) {
              statusLabel = 'Estourado!';
              statusBadge = 'bg-[#F87171]/20 text-[#F87171] border border-[#F87171]/30';
              barColor = 'bg-[#F87171]';
            } else if (percentage >= 80) {
              statusLabel = 'Alerta';
              statusBadge = 'bg-amber-400/20 text-amber-300 border border-amber-400/30';
              barColor = 'bg-amber-400';
            }

            return (
              <div
                key={b.id}
                className="rounded-3xl border border-white/10 bg-[#121212] p-6 shadow-md space-y-4"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className="flex h-10 w-10 items-center justify-center rounded-2xl text-white font-bold"
                      style={{ backgroundColor: cat?.color || '#3B82F6' }}
                    >
                      <CategoryIcon name={cat?.icon || 'Tag'} className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-black text-white">
                        {cat?.name || 'Categoria'}
                      </h3>
                      <span className={`inline-block rounded-full px-2.5 py-0.5 text-[9px] font-black uppercase tracking-wider ${statusBadge}`}>
                        {statusLabel} ({percentage}%)
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => onOpenBudgetModal(b)}
                      className="rounded-full p-2 text-white/40 hover:bg-white/10 hover:text-white"
                      title="Editar limite"
                    >
                      <Edit2 className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => onDeleteBudget(b.id)}
                      className="rounded-full p-2 text-white/40 hover:bg-rose-500/20 hover:text-[#F87171]"
                      title="Excluir"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="space-y-2">
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                      style={{ width: `${Math.min(100, percentage)}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between text-xs font-mono font-bold text-white/70">
                    <span>{formatCurrency(spent)} gasto</span>
                    <span>Teto: {formatCurrency(b.limit)}</span>
                  </div>
                </div>

                <div className="pt-3 border-t border-white/10 text-[11px] font-mono text-white/40 flex justify-between">
                  <span>
                    {remaining >= 0
                      ? `Resta ${formatCurrency(remaining)}`
                      : `Excedeu ${formatCurrency(Math.abs(remaining))}`}
                  </span>
                  <span>Mês: {currentMonth}</span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
