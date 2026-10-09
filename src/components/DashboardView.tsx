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
import { getCurrentBalances } from '../utils/balances';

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
  accounts: storedAccounts,
  budgets,
  goals,
  currentMonth,
  onOpenNewTransaction,
  onOpenReceiptScanner,
  onNavigateTab,
}) => {
  // Current balances: pending/future entries stay out until they are paid
  const currentBalances = getCurrentBalances(storedAccounts, transactions);
  const accounts = storedAccounts.map((a) => ({ ...a, balance: currentBalances.get(a.id) ?? a.balance }));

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

  // Recent transactions — recurring/installment entries dated in the future are not "recent" yet
  const today = new Date();
  const todayISO = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  const recentTransactions = transactions
    .filter((t) => t.date <= todayISO)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 6);

  return (
    <div className="space-y-6">
      {/* Top Hero Banner & Quick Actions */}
      <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between rounded-2xl bg-surface border border-line p-8 text-fg shadow-xl">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-full bg-fg/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-fg/80 border border-line">
              Resumo do Mês
            </span>
            <span className="text-xs tabular-nums text-muted">
              Patrimônio Líquido: <strong className="text-fg font-bold">{formatCurrency(totalNetWorth)}</strong>
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight leading-none pt-1">
            Visão Geral <span className="text-faint">Financeira</span>
          </h1>
          <p className="text-xs font-medium text-muted max-w-xl">
            Acompanhe entradas, saídas, faturas e o andamento dos seus orçamentos mensais com precisão.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={onOpenReceiptScanner}
            className="flex items-center gap-2 rounded-full bg-fg/5 border border-line-strong px-5 py-3 text-xs font-semibold text-fg hover:bg-fg/10 transition"
          >
            <Sparkles className="h-4 w-4 text-fg" />
            <span>Escanear Foto</span>
          </button>
          <button
            onClick={onOpenNewTransaction}
            className="flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-xs font-semibold text-on-primary hover:bg-primary-hover transition shadow-lg"
          >
            <Plus className="h-4 w-4 stroke-[3]" />
            <span>Nova Transação</span>
          </button>
        </div>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Receitas */}
        <div className="rounded-xl border border-line bg-surface p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-faint">Receitas</span>
            <div className="rounded-full bg-income/10 p-2.5 text-income">
              <TrendingUp className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-4 text-3xl tabular-nums font-bold text-income">
            {formatCurrency(totalIncome)}
          </p>
          <p className="mt-1 text-[11px] font-semibold uppercase tracking-wider text-faint">
            Entradas confirmadas
          </p>
        </div>

        {/* Despesas */}
        <div className="rounded-xl border border-line bg-surface p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-faint">Despesas</span>
            <div className="rounded-full bg-expense/10 p-2.5 text-expense">
              <TrendingDown className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-4 text-3xl tabular-nums font-bold text-expense">
            {formatCurrency(totalExpense)}
          </p>
          <p className="mt-1 text-[11px] font-semibold uppercase tracking-wider text-faint">
            Gastos totais lançados
          </p>
        </div>

        {/* Saldo do Mês */}
        <div className="rounded-xl border border-line bg-surface p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-faint">Saldo do Mês</span>
            <div className="rounded-full bg-fg/10 p-2.5 text-fg">
              <Wallet className="h-4 w-4" />
            </div>
          </div>
          <p
            className={`mt-4 text-3xl tabular-nums font-bold ${
              netBalance >= 0 ? 'text-fg' : 'text-expense'
            }`}
          >
            {formatCurrency(netBalance)}
          </p>
          <p className="mt-1 text-[11px] font-semibold uppercase tracking-wider text-faint">
            Receita líquida restante
          </p>
        </div>

        {/* Taxa de Poupança */}
        <div className="rounded-xl border border-line bg-surface p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-faint">Taxa de Poupança</span>
            <div className="rounded-full bg-indigo-500/10 p-2.5 text-primary">
              <PiggyBank className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-4 text-3xl tabular-nums font-bold text-primary">
            {savingsRate}%
          </p>
          <p className="mt-1 text-[11px] font-semibold uppercase tracking-wider text-faint">
            Economizado do total
          </p>
        </div>
      </div>

      {/* Main Grid: Charts & Budget Progress */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Expenses Pie Chart */}
        <div className="lg:col-span-2 rounded-2xl border border-line bg-surface p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-bold tracking-tight text-fg">
                Distribuição por Categoria
              </h2>
              <p className="text-xs text-faint">Visão analítica das despesas no mês</p>
            </div>
            <button
              onClick={() => onNavigateTab('reports')}
              className="flex items-center gap-1.5 text-xs font-semibold text-muted hover:text-fg transition"
            >
              <span>Relatórios</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {categoryPieData.length === 0 ? (
            <div className="flex h-64 flex-col items-center justify-center text-faint">
              <p className="text-xs font-semibold">Nenhuma despesa lançada neste mês.</p>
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
                        <Cell key={`cell-${index}`} fill={entry.color} stroke="var(--surface)" strokeWidth={2} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(val: number) => formatCurrency(val)}
                      contentStyle={{
                        borderRadius: '16px',
                        backgroundColor: 'var(--surface)',
                        borderColor: 'var(--line-strong)',
                        color: 'var(--fg)',
                        fontSize: 12,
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
                    <div key={item.name} className="flex items-center justify-between text-xs p-2 rounded-xl bg-fg/5 border border-line">
                      <div className="flex items-center gap-2.5">
                        <span
                          className="h-3 w-3 rounded-full shrink-0"
                          style={{ backgroundColor: item.color }}
                        />
                        <span className="font-bold text-fg">
                          {item.name}
                        </span>
                      </div>
                      <div className="text-right tabular-nums font-bold text-fg">
                        {formatCurrency(item.value)}{' '}
                        <span className="text-[11px] text-faint font-normal">({pct}%)</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Orçamentos Mensais Widget */}
        <div className="rounded-2xl border border-line bg-surface p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-bold tracking-tight text-fg">
                Orçamentos
              </h2>
              <p className="text-xs text-faint">Limites definidos</p>
            </div>
            <button
              onClick={() => onNavigateTab('budgets')}
              className="flex items-center gap-1 text-xs font-semibold text-muted hover:text-fg transition"
            >
              <span>Ver Todos</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="space-y-4">
            {budgetProgressItems.length === 0 ? (
              <p className="text-xs text-faint text-center py-6 font-semibold">
                Nenhum orçamento configurado.
              </p>
            ) : (
              budgetProgressItems.slice(0, 4).map((item) => {
                let barColor = 'bg-primary';
                if (item.percentage >= 100) barColor = 'bg-expense';
                else if (item.percentage >= 80) barColor = 'bg-amber-400';

                return (
                  <div key={item.id} className="space-y-2 p-3 rounded-xl bg-fg/5 border border-line">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <span
                          className="p-1.5 rounded-lg text-white"
                          style={{ backgroundColor: item.categoryColor }}
                        >
                          <CategoryIcon name={item.categoryIcon} className="h-3.5 w-3.5" />
                        </span>
                        <span className="font-bold text-fg">
                          {item.categoryName}
                        </span>
                      </div>
                      <span className="tabular-nums font-bold text-fg/80 text-xs">
                        {formatCurrency(item.spent)} / {formatCurrency(item.limit)}
                      </span>
                    </div>

                    <div className="h-2 w-full overflow-hidden rounded-full bg-fg/10">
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
        <div className="rounded-2xl border border-line bg-surface p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-muted" />
              <h2 className="text-xl font-bold tracking-tight text-fg">
                Cartões
              </h2>
            </div>
            <button
              onClick={() => onNavigateTab('accounts')}
              className="text-xs font-semibold text-muted hover:text-fg transition"
            >
              Gerenciar
            </button>
          </div>

          <div className="space-y-3">
            {creditCards.length === 0 ? (
              <p className="text-xs text-faint py-4 font-semibold text-center">Nenhum cartão cadastrado.</p>
            ) : (
              creditCards.map((card) => {
                const invoiceAmount = Math.abs(card.balance);
                const limit = card.creditLimit || 5000;
                const available = limit - invoiceAmount;

                return (
                  <div
                    key={card.id}
                    className="rounded-xl border border-line bg-fg/5 p-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-xs text-fg">
                        {card.name}
                      </span>
                      <span className="text-xs tabular-nums font-bold text-expense">
                        {formatCurrency(invoiceAmount)}
                      </span>
                    </div>

                    <div className="mt-3 flex items-center justify-between text-[11px] tabular-nums text-faint">
                      <span>Fechamento: dia {card.closingDay || 22}</span>
                      <span>Vencimento: dia {card.dueDay || 5}</span>
                    </div>

                    <div className="mt-2 text-xs tabular-nums font-bold text-income">
                      Disponível: {formatCurrency(available)}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="lg:col-span-2 rounded-2xl border border-line bg-surface p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-bold tracking-tight text-fg">
                Últimos Lançamentos
              </h2>
              <p className="text-xs text-faint">Movimentações recentes</p>
            </div>
            <button
              onClick={() => onNavigateTab('transactions')}
              className="flex items-center gap-1.5 text-xs font-semibold text-muted hover:text-fg transition"
            >
              <span>Ver Todos</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="divide-y divide-line">
            {recentTransactions.map((tx) => {
              const cat = categories.find((c) => c.id === tx.categoryId);
              const acc = accounts.find((a) => a.id === tx.accountId);

              return (
                <div key={tx.id} className="flex items-center justify-between py-3.5">
                  <div className="flex items-center gap-3.5">
                    <div
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white font-bold"
                      style={{ backgroundColor: cat?.color || '#6B7280' }}
                    >
                      <CategoryIcon name={cat?.icon || 'Tag'} className="h-5 w-5" />
                    </div>

                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-bold text-fg">
                          {tx.description}
                        </p>
                        {tx.isRecurring && (
                          <span className="rounded-full bg-fg/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-fg/80">
                            Recorrente
                          </span>
                        )}
                        {tx.totalInstallments && (
                          <span className="rounded-full bg-fg/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-fg/80">
                            {tx.currentInstallment}/{tx.totalInstallments}x
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-faint">
                        {formatDate(tx.date)} • {acc?.name || 'Conta'}
                      </p>
                    </div>
                  </div>

                  <div className="text-right tabular-nums font-bold text-base">
                    <span
                      className={
                        tx.type === 'income'
                          ? 'text-income'
                          : 'text-fg'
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
