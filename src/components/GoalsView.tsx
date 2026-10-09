import React from 'react';
import { Target, Plus, Edit2, Trash2, ArrowUpRight, CheckCircle2, ShieldCheck, Plane, CarFront, Home, Gift } from 'lucide-react';
import { Goal } from '../types';
import { formatCurrency, formatDate } from '../utils/formatters';

interface GoalsViewProps {
  goals: Goal[];
  onOpenGoalModal: (goal?: Goal) => void;
  onOpenDepositModal: (goal: Goal) => void;
  onDeleteGoal: (id: string) => void;
}

export const GoalsView: React.FC<GoalsViewProps> = ({
  goals,
  onOpenGoalModal,
  onOpenDepositModal,
  onDeleteGoal,
}) => {
  const getGoalIcon = (iconName: string) => {
    switch (iconName) {
      case 'Plane':
        return <Plane className="h-5 w-5" />;
      case 'CarFront':
        return <CarFront className="h-5 w-5" />;
      case 'Home':
        return <Home className="h-5 w-5" />;
      case 'Gift':
        return <Gift className="h-5 w-5" />;
      default:
        return <ShieldCheck className="h-5 w-5" />;
    }
  };

  const totalSavedInGoals = goals.reduce((acc, g) => acc + g.currentAmount, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-fg">
            Metas de Economia & <span className="text-faint">Sonhos</span>
          </h1>
          <p className="text-xs text-muted">
            Defina objetivos financeiros para reserva de emergência, viagens ou grandes compras.
          </p>
        </div>

        <button
          onClick={() => onOpenGoalModal()}
          className="flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-xs font-semibold text-on-primary hover:bg-primary-hover transition shadow-sm"
        >
          <Plus className="h-4 w-4 stroke-[3]" />
          <span>Criar Nova Meta</span>
        </button>
      </div>

      {/* Total saved banner */}
      <div className="rounded-2xl border border-line bg-surface p-6 text-fg shadow-sm flex items-center justify-between">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-faint">Total Acumulado em Metas</span>
          <p className="text-3xl tabular-nums font-bold text-income mt-1">{formatCurrency(totalSavedInGoals)}</p>
          <p className="text-xs tabular-nums text-muted mt-1">{goals.length} metas em andamento</p>
        </div>
        <Target className="h-12 w-12 text-fg/20" />
      </div>

      {/* Goals Grid */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {goals.map((goal) => {
          const pct = Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100));
          const remaining = Math.max(0, goal.targetAmount - goal.currentAmount);

          return (
            <div
              key={goal.id}
              className="rounded-2xl border border-line bg-surface p-6 shadow-sm space-y-4"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3.5">
                  <div
                    className="flex h-11 w-11 items-center justify-center rounded-xl text-white font-bold"
                    style={{ backgroundColor: goal.color }}
                  >
                    {getGoalIcon(goal.icon)}
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-fg">
                      {goal.title}
                    </h3>
                    <p className="text-xs tabular-nums text-faint">Meta até {formatDate(goal.targetDate)}</p>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => onOpenGoalModal(goal)}
                    className="rounded-full p-2 text-faint hover:bg-fg/10 hover:text-fg"
                    title="Editar"
                  >
                    <Edit2 className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => onDeleteGoal(goal.id)}
                    className="rounded-full p-2 text-faint hover:bg-rose-500/20 hover:text-expense"
                    title="Excluir"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Amounts */}
              <div className="space-y-2">
                <div className="flex items-baseline justify-between text-xs tabular-nums">
                  <span className="font-bold text-fg text-xl">
                    {formatCurrency(goal.currentAmount)}
                  </span>
                  <span className="text-muted">
                    Objetivo: {formatCurrency(goal.targetAmount)}
                  </span>
                </div>

                {/* Progress bar */}
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-fg/10">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ backgroundColor: goal.color, width: `${pct}%` }}
                  />
                </div>

                <div className="flex justify-between text-xs tabular-nums text-faint pt-1">
                  <span>{pct}% concluído</span>
                  <span>Falta: {formatCurrency(remaining)}</span>
                </div>
              </div>

              {goal.notes && (
                <p className="text-xs text-muted italic bg-fg/5 border border-line p-3 rounded-xl">
                  "{goal.notes}"
                </p>
              )}

              {/* Deposit / Withdraw Action */}
              <button
                onClick={() => onOpenDepositModal(goal)}
                className="w-full flex items-center justify-center gap-2 rounded-full bg-fg/5 border border-line py-2.5 text-xs font-semibold text-fg hover:bg-fg/10 transition"
              >
                <ArrowUpRight className="h-4 w-4 text-income" />
                <span>Aportar / Resgatar Dinheiro</span>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
