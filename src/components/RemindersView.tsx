import React, { useState } from 'react';
import {
  Bell,
  Plus,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Calendar,
  DollarSign,
  Trash2,
  Edit2,
  ArrowDownRight,
  ArrowUpRight,
  Check,
} from 'lucide-react';
import { Reminder, Category, Account } from '../types';
import { formatCurrency, formatDate } from '../utils/formatters';

interface RemindersViewProps {
  reminders: Reminder[];
  categories: Category[];
  accounts: Account[];
  onOpenReminderModal: (reminder?: Reminder) => void;
  onTogglePaid: (reminderId: string, autoCreateTransaction?: boolean) => void;
  onDeleteReminder: (id: string) => void;
}

export const RemindersView: React.FC<RemindersViewProps> = ({
  reminders,
  categories,
  accounts,
  onOpenReminderModal,
  onTogglePaid,
  onDeleteReminder,
}) => {
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'paid'>('pending');
  const [filterType, setFilterType] = useState<'all' | 'expense' | 'income'>('all');

  const todayStr = new Date().toISOString().split('T')[0];

  const getCategory = (catId?: string) => categories.find((c) => c.id === catId);
  const getAccount = (accId?: string) => accounts.find((a) => a.id === accId);

  // Helper to compute days difference
  const getDaysUntilDue = (dueDate: string) => {
    const today = new Date(todayStr);
    const due = new Date(dueDate);
    const diffTime = due.getTime() - today.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const filteredReminders = reminders.filter((rem) => {
    if (filterStatus === 'pending' && rem.isPaid) return false;
    if (filterStatus === 'paid' && !rem.isPaid) return false;
    if (filterType !== 'all' && rem.type !== filterType) return false;
    return true;
  });

  // Sort by due date ascending
  const sortedReminders = [...filteredReminders].sort(
    (a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()
  );

  const pendingExpenses = reminders
    .filter((r) => !r.isPaid && r.type === 'expense')
    .reduce((sum, r) => sum + r.amount, 0);

  const pendingIncome = reminders
    .filter((r) => !r.isPaid && r.type === 'income')
    .reduce((sum, r) => sum + r.amount, 0);

  const overdueCount = reminders.filter(
    (r) => !r.isPaid && getDaysUntilDue(r.dueDate) < 0
  ).length;

  const dueSoonCount = reminders.filter((r) => {
    const days = getDaysUntilDue(r.dueDate);
    return !r.isPaid && days >= 0 && days <= (r.reminderDaysBefore ?? 3);
  }).length;

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl sm:text-4xl font-black uppercase tracking-tight text-white">
            Lembretes de <span className="text-white/40">Pagamento</span>
          </h1>
          <p className="text-xs text-white/50">
            Acompanhe contas a pagar e valores a receber com notificações de vencimento configuráveis.
          </p>
        </div>

        <button
          onClick={() => onOpenReminderModal()}
          className="flex items-center gap-2 rounded-full bg-white px-6 py-2.5 text-[11px] font-black uppercase tracking-widest text-black hover:bg-slate-200 transition shadow-md"
        >
          <Plus className="h-4 w-4 stroke-[3]" />
          <span>Novo Lembrete</span>
        </button>
      </div>

      {/* Stats Cards Banner */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-3xl border border-white/10 bg-[#121212] p-5 text-white shadow-md">
          <div className="flex items-center justify-between text-rose-400">
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-white/40">Contas a Pagar</span>
            <ArrowDownRight className="h-4 w-4" />
          </div>
          <p className="text-2xl font-mono font-bold text-[#F87171] mt-2">
            {formatCurrency(pendingExpenses)}
          </p>
          <p className="text-[11px] text-white/40 mt-1 font-mono">
            {reminders.filter((r) => !r.isPaid && r.type === 'expense').length} contas pendentes
          </p>
        </div>

        <div className="rounded-3xl border border-white/10 bg-[#121212] p-5 text-white shadow-md">
          <div className="flex items-center justify-between text-emerald-400">
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-white/40">Valores a Receber</span>
            <ArrowUpRight className="h-4 w-4" />
          </div>
          <p className="text-2xl font-mono font-bold text-[#4ADE80] mt-2">
            {formatCurrency(pendingIncome)}
          </p>
          <p className="text-[11px] text-white/40 mt-1 font-mono">
            {reminders.filter((r) => !r.isPaid && r.type === 'income').length} recebimentos pendentes
          </p>
        </div>

        <div className="rounded-3xl border border-white/10 bg-[#121212] p-5 text-white shadow-md">
          <div className="flex items-center justify-between text-amber-400">
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-white/40">Alertas de Vencimento</span>
            <AlertTriangle className="h-4 w-4 text-[#F59E0B]" />
          </div>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-2xl font-mono font-bold text-[#F59E0B]">
              {overdueCount + dueSoonCount}
            </span>
            <span className="text-xs text-white/60">alertas ativos</span>
          </div>
          <p className="text-[11px] text-white/40 mt-1">
            {overdueCount} atrasadas, {dueSoonCount} nos próximos dias
          </p>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#121212] p-3">
        {/* Status Tabs */}
        <div className="flex items-center gap-1 rounded-full bg-white/5 p-1 border border-white/5">
          <button
            onClick={() => setFilterStatus('pending')}
            className={`rounded-full px-4 py-1.5 text-[10px] font-black uppercase tracking-wider transition ${
              filterStatus === 'pending'
                ? 'bg-white text-black shadow-sm'
                : 'text-white/50 hover:text-white'
            }`}
          >
            Pendentes
          </button>
          <button
            onClick={() => setFilterStatus('paid')}
            className={`rounded-full px-4 py-1.5 text-[10px] font-black uppercase tracking-wider transition ${
              filterStatus === 'paid'
                ? 'bg-white text-black shadow-sm'
                : 'text-white/50 hover:text-white'
            }`}
          >
            Pagas / Concluídas
          </button>
          <button
            onClick={() => setFilterStatus('all')}
            className={`rounded-full px-4 py-1.5 text-[10px] font-black uppercase tracking-wider transition ${
              filterStatus === 'all'
                ? 'bg-white text-black shadow-sm'
                : 'text-white/50 hover:text-white'
            }`}
          >
            Todas ({reminders.length})
          </button>
        </div>

        {/* Type Filter Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setFilterType('all')}
            className={`rounded-full px-3 py-1 text-[10px] font-bold border ${
              filterType === 'all'
                ? 'border-white bg-white/10 text-white'
                : 'border-white/10 text-white/40 hover:text-white'
            }`}
          >
            Todos Tipos
          </button>
          <button
            onClick={() => setFilterType('expense')}
            className={`rounded-full px-3 py-1 text-[10px] font-bold border ${
              filterType === 'expense'
                ? 'border-rose-500/50 bg-rose-500/10 text-[#F87171]'
                : 'border-white/10 text-white/40 hover:text-white'
            }`}
          >
            Despesas
          </button>
          <button
            onClick={() => setFilterType('income')}
            className={`rounded-full px-3 py-1 text-[10px] font-bold border ${
              filterType === 'income'
                ? 'border-emerald-500/50 bg-emerald-500/10 text-[#4ADE80]'
                : 'border-white/10 text-white/40 hover:text-white'
            }`}
          >
            Receitas
          </button>
        </div>
      </div>

      {/* Reminders List */}
      {sortedReminders.length === 0 ? (
        <div className="rounded-3xl border border-white/10 bg-[#121212] p-12 text-center text-white/40">
          <Bell className="mx-auto h-12 w-12 text-white/10 mb-3" />
          <p className="text-sm font-bold uppercase tracking-wider">
            Nenhum lembrete encontrado
          </p>
          <p className="text-xs text-white/30 mt-1">
            Clique em "Novo Lembrete" para cadastrar uma conta ou receita futura.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {sortedReminders.map((rem) => {
            const daysLeft = getDaysUntilDue(rem.dueDate);
            const isOverdue = !rem.isPaid && daysLeft < 0;
            const isToday = !rem.isPaid && daysLeft === 0;
            const isDueSoon = !rem.isPaid && daysLeft > 0 && daysLeft <= (rem.reminderDaysBefore ?? 3);

            const cat = getCategory(rem.categoryId);
            const acc = getAccount(rem.accountId);

            return (
              <div
                key={rem.id}
                className={`relative rounded-3xl border p-5 shadow-lg transition-all space-y-3 ${
                  rem.isPaid
                    ? 'border-white/5 bg-[#121212]/60 opacity-75'
                    : isOverdue
                    ? 'border-rose-500/40 bg-rose-950/20'
                    : isToday || isDueSoon
                    ? 'border-amber-500/40 bg-amber-950/20'
                    : 'border-white/10 bg-[#121212]'
                }`}
              >
                {/* Status Header Badge */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[9px] font-black uppercase tracking-wider ${
                        rem.isPaid
                          ? 'bg-emerald-500/20 text-[#4ADE80] border border-emerald-500/30'
                          : isOverdue
                          ? 'bg-rose-500/20 text-[#F87171] border border-rose-500/30'
                          : isToday
                          ? 'bg-amber-500/20 text-[#F59E0B] border border-amber-500/30'
                          : isDueSoon
                          ? 'bg-amber-500/10 text-[#FCD34D] border border-amber-500/20'
                          : 'bg-white/10 text-white/60 border border-white/10'
                      }`}
                    >
                      {rem.isPaid ? (
                        <>
                          <CheckCircle2 className="h-3 w-3" /> Concluído
                        </>
                      ) : isOverdue ? (
                        <>
                          <AlertTriangle className="h-3 w-3" /> Atrasado ({Math.abs(daysLeft)}d)
                        </>
                      ) : isToday ? (
                        <>
                          <Clock className="h-3 w-3" /> Vence Hoje
                        </>
                      ) : isDueSoon ? (
                        <>
                          <Clock className="h-3 w-3" /> Vence em {daysLeft} dias
                        </>
                      ) : (
                        <>
                          <Calendar className="h-3 w-3" /> Em {daysLeft} dias
                        </>
                      )}
                    </span>

                    {rem.type === 'expense' ? (
                      <span className="text-[10px] font-bold text-rose-400 uppercase tracking-wider">Despesa</span>
                    ) : (
                      <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider">Receita</span>
                    )}
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => onOpenReminderModal(rem)}
                      className="rounded-full p-1.5 text-white/40 hover:bg-white/10 hover:text-white"
                      title="Editar Lembrete"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => onDeleteReminder(rem.id)}
                      className="rounded-full p-1.5 text-white/40 hover:bg-rose-500/20 hover:text-[#F87171]"
                      title="Excluir Lembrete"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Main Details */}
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className={`text-base font-black ${rem.isPaid ? 'line-through text-white/50' : 'text-white'}`}>
                      {rem.title}
                    </h3>
                    <p className="text-xs font-mono text-white/40 mt-0.5">
                      Vencimento: <span className="text-white font-bold">{formatDate(rem.dueDate)}</span>
                    </p>
                  </div>

                  <p
                    className={`text-xl font-mono font-bold ${
                      rem.type === 'expense' ? 'text-[#F87171]' : 'text-[#4ADE80]'
                    }`}
                  >
                    {rem.type === 'expense' ? '-' : '+'}{formatCurrency(rem.amount, rem.currency)}
                  </p>
                </div>

                {/* Tags & Meta Info */}
                <div className="flex flex-wrap items-center gap-2 text-[10px] text-white/50 pt-1">
                  {cat && (
                    <span className="rounded-full bg-white/5 border border-white/10 px-2.5 py-0.5 font-semibold text-white/80">
                      {cat.name}
                    </span>
                  )}
                  {acc && (
                    <span className="rounded-full bg-white/5 border border-white/10 px-2.5 py-0.5 font-mono text-white/70">
                      {acc.name}
                    </span>
                  )}
                  {rem.reminderDaysBefore !== undefined && (
                    <span className="rounded-full bg-white/5 px-2 py-0.5 text-white/40">
                      Aviso {rem.reminderDaysBefore}d antes
                    </span>
                  )}
                  {rem.recurrence && rem.recurrence !== 'none' && (
                    <span className="rounded-full bg-white/5 px-2 py-0.5 text-white/40 capitalize">
                      {rem.recurrence === 'monthly' ? 'Mensal' : rem.recurrence}
                    </span>
                  )}
                </div>

                {rem.notes && (
                  <p className="text-xs text-white/50 italic bg-white/5 p-2.5 rounded-xl">
                    "{rem.notes}"
                  </p>
                )}

                {/* Action Button: Mark Paid / Unpaid */}
                <div className="pt-2 border-t border-white/5 flex items-center justify-between">
                  <span className="text-[10px] text-white/30">
                    {rem.isPaid ? 'Status: Pago / Concluído' : 'Ação de Liquidação:'}
                  </span>

                  <button
                    onClick={() => onTogglePaid(rem.id, !rem.isPaid)}
                    className={`flex items-center gap-1.5 rounded-full px-4 py-2 text-[10px] font-black uppercase tracking-wider transition ${
                      rem.isPaid
                        ? 'bg-white/10 text-white/60 hover:bg-white/20'
                        : rem.type === 'expense'
                        ? 'bg-rose-500 text-white hover:bg-rose-600 shadow-md'
                        : 'bg-emerald-500 text-black hover:bg-emerald-400 shadow-md'
                    }`}
                  >
                    <Check className="h-3.5 w-3.5 stroke-[3]" />
                    <span>{rem.isPaid ? 'Marcar como Pendente' : rem.type === 'expense' ? 'Pagar e Lançar' : 'Receber e Lançar'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
