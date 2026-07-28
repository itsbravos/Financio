import React from 'react';
import {
  TrendingUp,
  TrendingDown,
  Wallet,
  PiggyBank,
  Plus,
  Sparkles,
  AlertTriangle,
  ArrowRight,
  CreditCard,
  Target,
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import {
  Transaction,
  Category,
  Account,
  Budget,
  Goal,
  ActiveTab,
} from '../types';
import { formatCurrency, formatDate } from '../utils/formatters';
import { CategoryIcon } from './CategoryIcon';

interface DashboardViewProps {
  transactions: Transaction[];
  categories: Category[];
  accounts: Account[];
  budgets: Budget[];
  goals: Goal[];
  currentMonth: string;
  onOpenNewTransaction: () => void;
  onOpenReceiptScanner: () => void;
  onNavigateTab: (tab: ActiveTab) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  transactions,
  categories,
  accounts,
  budgets,
  goals,
  currentMonth,
  onOpenNewTransaction,
  onOpenReceiptScanner,
  onNavigateTab,
}) => {
  // Filter transactions for selected month
  const monthTransactions = transactions.filter((t) => t.date.startsWith(currentMonth));

  // Totals
  const totalIncome = monthTransactions
    .filter((t) => t.type === 'income')
    .reduce((acc, t) => acc + t.amount, 0);

  const totalExpense = monthTransactions
    .filter((t) => t.type === 'expense')
    .reduce((acc, t) => acc + t.amount, 0);

  const netBalance = totalIncome - totalExpense;

  const savingsRate =
    totalIncome > 0 ? Math.max(0, Math.round(((totalIncome - totalExpense) / totalIncome) * 100)) : 0;

  // Net Worth (Soma de todos os saldos das contas)
  const totalNetWorth = accounts.reduce((acc, a) => {
    if (a.type === 'credit_card') return acc - Math.abs(a.balance);
    return acc + a.balance;
  }, 0);

  // Category expense breakdown for chart
  const categoryExpensesMap = new Map<string, number>();
  monthTransactions
    .filter((t) => t.type === 'expense')
    .forEach((t) => {
      const current = categoryExpensesMap.get(t.categoryId) || 0;
      categoryExpensesMap.set(t.categoryId, current + t.amount);
    });

  const categoryPieData = Array.from(categoryExpensesMap.entries()).map(([catId, amount]) => {
    const cat = categories.find((c) => c.id === catId);
    return {
      name: cat?.name || 'Outros',
      value: amount,
      color: cat?.color || '#3B82F6',
    };
  });

  // Credit Card Accounts summary
  const creditCards = accounts.filter((a) => a.type === 'credit_card');

  // Budget progress items for current month
  const budgetProgressItems = budgets
    .filter((b) => b.month === currentMonth)
    .map((b) => {
      const cat = categories.find((c) => c.id === b.categoryId);
      const spent = monthTransactions
        .filter((t) => t.type === 'expense' && t.categoryId === b.categoryId)
        .reduce((acc, t) => acc + t.amount, 0);
      const percentage = Math.round((spent / b.limit) * 100);

      return {
        id: b.id,
        categoryName: cat?.name || 'Categoria',
        categoryColor: cat?.color || '#3B82F6',
        categoryIcon: cat?.icon || 'Tag',
        spent,
        limit: b.limit,
        percentage,
      };
    });

  // Recent 5 transactions
  const recentTransactions = [...transactions]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 6);

  return (
    <div className="space-y-6">
      {/* Top Hero Banner & Quick Actions */}
      <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between rounded-3xl bg-[#121212] border border-white/10 p-8 text-white shadow-2xl">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-full bg-white/10 px-3 py-1 text-[10px] font-black uppercase tracking-[0.25em] text-white/70 border border-white/10">
              Resumo do Mês
            </span>
            <span className="text-xs font-mono text-white/60">
              Patrimônio Líquido: <strong className="text-white font-bold">{formatCurrency(totalNetWorth)}</strong>
            </span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-black uppercase tracking-tighter leading-none pt-1">
            Visão Geral <span className="text-white/30">Financeira</span>
          </h1>
          <p className="text-xs font-medium text-white/50 max-w-xl">
            Acompanhe entradas, saídas, faturas e o andamento dos seus orçamentos mensais com precisão.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={onOpenReceiptScanner}
            className="flex items-center gap-2 rounded-full bg-white/5 border border-white/15 px-5 py-3 text-xs font-black uppercase tracking-wider text-white hover:bg-white/10 transition"
          >
            <Sparkles className="h-4 w-4 text-white" />
            <span>Escanear Foto</span>
          </button>
          <button
            onClick={onOpenNewTransaction}
            className="flex items-center gap-2 rounded-full bg-white px-6 py-3 text-xs font-black uppercase tracking-widest text-black hover:bg-slate-200 transition shadow-lg"
          >
            <Plus className="h-4 w-4 stroke-[3]" />
            <span>Nova Transação</span>
          </button>
        </div>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Receitas */}
        <div className="rounded-2xl border border-white/10 bg-[#121212] p-6 shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-black uppercase tracking-[0.25em] text-white/40">Receitas</span>
            <div className="rounded-full bg-[#4ADE80]/10 p-2.5 text-[#4ADE80]">
              <TrendingUp className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-4 text-3xl font-mono font-bold text-[#4ADE80]">
            {formatCurrency(totalIncome)}
          </p>
          <p className="mt-1 text-[10px] font-black uppercase tracking-wider text-white/30">
            Entradas confirmadas
          </p>
        </div>

        {/* Despesas */}
        <div className="rounded-2xl border border-white/10 bg-[#121212] p-6 shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-black uppercase tracking-[0.25em] text-white/40">Despesas</span>
            <div className="rounded-full bg-[#F87171]/10 p-2.5 text-[#F87171]">
              <TrendingDown className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-4 text-3xl font-mono font-bold text-[#F87171]">
            {formatCurrency(totalExpense)}
          </p>
          <p className="mt-1 text-[10px] font-black uppercase tracking-wider text-white/30">
            Gastos totais lançados
          </p>
        </div>

        {/* Saldo do Mês */}
        <div className="rounded-2xl border border-white/10 bg-[#121212] p-6 shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-black uppercase tracking-[0.25em] text-white/40">Saldo do Mês</span>
            <div className="rounded-full bg-white/10 p-2.5 text-white">
              <Wallet className="h-4 w-4" />
            </div>
          </div>
          <p
            className={`mt-4 text-3xl font-mono font-bold ${
              netBalance >= 0 ? 'text-white' : 'text-[#F87171]'
            }`}
          >
            {formatCurrency(netBalance)}
          </p>
          <p className="mt-1 text-[10px] font-black uppercase tracking-wider text-white/30">
            Receita líquida restante
          </p>
        </div>

        {/* Taxa de Poupança */}
        <div className="rounded-2xl border border-white/10 bg-[#121212] p-6 shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-black uppercase tracking-[0.25em] text-white/40">Taxa de Poupança</span>
            <div className="rounded-full bg-indigo-500/10 p-2.5 text-indigo-300">
              <PiggyBank className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-4 text-3xl font-mono font-bold text-indigo-300">
            {savingsRate}%
          </p>
          <p className="mt-1 text-[10px] font-black uppercase tracking-wider text-white/30">
            Economizado do total
          </p>
        </div>
      </div>

      {/* Main Grid: Charts & Budget Progress */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Expenses Pie Chart */}
        <div className="lg:col-span-2 rounded-3xl border border-white/10 bg-[#121212] p-6 shadow-md">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-black uppercase tracking-tight text-white">
                Distribuição por Categoria
              </h2>
              <p className="text-xs text-white/40">Visão analítica das despesas no mês</p>
            </div>
            <button
              onClick={() => onNavigateTab('reports')}
              className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-white/60 hover:text-white transition"
            >
              <span>Relatórios</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {categoryPieData.length === 0 ? (
            <div className="flex h-64 flex-col items-center justify-center text-white/30">
              <p className="text-xs font-black uppercase tracking-widest">Nenhuma despesa lançada neste mês.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryPieData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={85}
                      innerRadius={50}
                      paddingAngle={4}
                    >
                      {categoryPieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} stroke="#121212" strokeWidth={2} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(val: number) => formatCurrency(val)}
                      contentStyle={{
                        borderRadius: '16px',
                        backgroundColor: '#0A0A0A',
                        borderColor: 'rgba(255,255,255,0.2)',
                        color: '#fff',
                        fontFamily: 'JetBrains Mono',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              {/* Legend List */}
              <div className="space-y-3 max-h-60 overflow-y-auto pr-2">
                {categoryPieData.map((item) => {
                  const pct = totalExpense > 0 ? Math.round((item.value / totalExpense) * 100) : 0;
                  return (
                    <div key={item.name} className="flex items-center justify-between text-xs p-2 rounded-xl bg-white/5 border border-white/5">
                      <div className="flex items-center gap-2.5">
                        <span
                          className="h-3 w-3 rounded-full shrink-0"
                          style={{ backgroundColor: item.color }}
                        />
                        <span className="font-bold text-white">
                          {item.name}
                        </span>
                      </div>
                      <div className="text-right font-mono font-bold text-white">
                        {formatCurrency(item.value)}{' '}
                        <span className="text-[10px] text-white/40 font-normal">({pct}%)</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Orçamentos Mensais Widget */}
        <div className="rounded-3xl border border-white/10 bg-[#121212] p-6 shadow-md">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-black uppercase tracking-tight text-white">
                Orçamentos
              </h2>
              <p className="text-xs text-white/40">Limites definidos</p>
            </div>
            <button
              onClick={() => onNavigateTab('budgets')}
              className="flex items-center gap-1 text-xs font-black uppercase tracking-wider text-white/60 hover:text-white transition"
            >
              <span>Ver Todos</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="space-y-4">
            {budgetProgressItems.length === 0 ? (
              <p className="text-xs text-white/40 text-center py-6 font-black uppercase tracking-widest">
                Nenhum orçamento configurado.
              </p>
            ) : (
              budgetProgressItems.slice(0, 4).map((item) => {
                let barColor = 'bg-white';
                if (item.percentage >= 100) barColor = 'bg-[#F87171]';
                else if (item.percentage >= 80) barColor = 'bg-amber-400';

                return (
                  <div key={item.id} className="space-y-2 p-3 rounded-2xl bg-white/5 border border-white/5">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <span
                          className="p-1.5 rounded-lg text-white"
                          style={{ backgroundColor: item.categoryColor }}
                        >
                          <CategoryIcon name={item.categoryIcon} className="h-3.5 w-3.5" />
                        </span>
                        <span className="font-bold text-white">
                          {item.categoryName}
                        </span>
                      </div>
                      <span className="font-mono font-bold text-white/80 text-[11px]">
                        {formatCurrency(item.spent)} / {formatCurrency(item.limit)}
                      </span>
                    </div>

                    <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                        style={{ width: `${Math.min(100, item.percentage)}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Credit Cards & Recent Transactions Section */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Credit Card Invoices */}
        <div className="rounded-3xl border border-white/10 bg-[#121212] p-6 shadow-md">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-white/60" />
              <h2 className="text-xl font-black uppercase tracking-tight text-white">
                Cartões
              </h2>
            </div>
            <button
              onClick={() => onNavigateTab('accounts')}
              className="text-xs font-black uppercase tracking-wider text-white/60 hover:text-white transition"
            >
              Gerenciar
            </button>
          </div>

          <div className="space-y-3">
            {creditCards.length === 0 ? (
              <p className="text-xs text-white/40 py-4 font-black uppercase tracking-widest text-center">Nenhum cartão cadastrado.</p>
            ) : (
              creditCards.map((card) => {
                const invoiceAmount = Math.abs(card.balance);
                const limit = card.creditLimit || 5000;
                const available = limit - invoiceAmount;

                return (
                  <div
                    key={card.id}
                    className="rounded-2xl border border-white/10 bg-white/5 p-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-black uppercase tracking-wider text-xs text-white">
                        {card.name}
                      </span>
                      <span className="text-xs font-mono font-bold text-[#F87171]">
                        {formatCurrency(invoiceAmount)}
                      </span>
                    </div>

                    <div className="mt-3 flex items-center justify-between text-[10px] font-mono text-white/40">
                      <span>Fechamento: dia {card.closingDay || 22}</span>
                      <span>Vencimento: dia {card.dueDay || 5}</span>
                    </div>

                    <div className="mt-2 text-[11px] font-mono font-bold text-[#4ADE80]">
                      Disponível: {formatCurrency(available)}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="lg:col-span-2 rounded-3xl border border-white/10 bg-[#121212] p-6 shadow-md">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-black uppercase tracking-tight text-white">
                Últimos Lançamentos
              </h2>
              <p className="text-xs text-white/40">Movimentações recentes</p>
            </div>
            <button
              onClick={() => onNavigateTab('transactions')}
              className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-white/60 hover:text-white transition"
            >
              <span>Ver Todos</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="divide-y divide-white/5">
            {recentTransactions.map((tx) => {
              const cat = categories.find((c) => c.id === tx.categoryId);
              const acc = accounts.find((a) => a.id === tx.accountId);

              return (
                <div key={tx.id} className="flex items-center justify-between py-3.5">
                  <div className="flex items-center gap-3.5">
                    <div
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl text-white font-bold"
                      style={{ backgroundColor: cat?.color || '#6B7280' }}
                    >
                      <CategoryIcon name={cat?.icon || 'Tag'} className="h-5 w-5" />
                    </div>

                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-bold text-white">
                          {tx.description}
                        </p>
                        {tx.isRecurring && (
                          <span className="rounded-full bg-white/10 px-2 py-0.5 text-[9px] font-black uppercase tracking-wider text-white/80">
                            Recorrente
                          </span>
                        )}
                        {tx.totalInstallments && (
                          <span className="rounded-full bg-white/10 px-2 py-0.5 text-[9px] font-black uppercase tracking-wider text-white/80">
                            {tx.currentInstallment}/{tx.totalInstallments}x
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-white/40">
                        {formatDate(tx.date)} • {acc?.name || 'Conta'}
                      </p>
                    </div>
                  </div>

                  <div className="text-right font-mono font-bold text-base">
                    <span
                      className={
                        tx.type === 'income'
                          ? 'text-[#4ADE80]'
                          : 'text-white'
                      }
                    >
                      {tx.type === 'income' ? '+' : '-'} {formatCurrency(tx.amount)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
