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
          <h1 className="text-3xl sm:text-4xl font-black uppercase tracking-tight text-white">
            Metas de Economia & <span className="text-white/40">Sonhos</span>
          </h1>
          <p className="text-xs text-white/50">
            Defina objetivos financeiros para reserva de emergência, viagens ou grandes compras.
          </p>
        </div>

        <button
          onClick={() => onOpenGoalModal()}
          className="flex items-center gap-2 rounded-full bg-white px-6 py-2.5 text-[11px] font-black uppercase tracking-widest text-black hover:bg-slate-200 transition shadow-md"
        >
          <Plus className="h-4 w-4 stroke-[3]" />
          <span>Criar Nova Meta</span>
        </button>
      </div>

      {/* Total saved banner */}
      <div className="rounded-3xl border border-white/10 bg-[#121212] p-6 text-white shadow-md flex items-center justify-between">
        <div>
          <span className="text-[10px] font-black uppercase tracking-[0.25em] text-white/40">Total Acumulado em Metas</span>
          <p className="text-3xl font-mono font-bold text-[#4ADE80] mt-1">{formatCurrency(totalSavedInGoals)}</p>
          <p className="text-xs font-mono text-white/50 mt-1">{goals.length} metas em andamento</p>
        </div>
        <Target className="h-12 w-12 text-white/20" />
      </div>

      {/* Goals Grid */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {goals.map((goal) => {
          const pct = Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100));
          const remaining = Math.max(0, goal.targetAmount - goal.currentAmount);

          return (
            <div
              key={goal.id}
              className="rounded-3xl border border-white/10 bg-[#121212] p-6 shadow-md space-y-4"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3.5">
                  <div
                    className="flex h-11 w-11 items-center justify-center rounded-2xl text-white font-bold"
                    style={{ backgroundColor: goal.color }}
                  >
                    {getGoalIcon(goal.icon)}
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-white">
                      {goal.title}
                    </h3>
                    <p className="text-xs font-mono text-white/40">Meta até {formatDate(goal.targetDate)}</p>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => onOpenGoalModal(goal)}
                    className="rounded-full p-2 text-white/40 hover:bg-white/10 hover:text-white"
                    title="Editar"
                  >
                    <Edit2 className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => onDeleteGoal(goal.id)}
                    className="rounded-full p-2 text-white/40 hover:bg-rose-500/20 hover:text-[#F87171]"
                    title="Excluir"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Amounts */}
              <div className="space-y-2">
                <div className="flex items-baseline justify-between text-xs font-mono">
                  <span className="font-bold text-white text-xl">
                    {formatCurrency(goal.currentAmount)}
                  </span>
                  <span className="text-white/50">
                    Objetivo: {formatCurrency(goal.targetAmount)}
                  </span>
                </div>

                {/* Progress bar */}
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ backgroundColor: goal.color, width: `${pct}%` }}
                  />
                </div>

                <div className="flex justify-between text-[11px] font-mono text-white/40 pt-1">
                  <span>{pct}% concluído</span>
                  <span>Falta: {formatCurrency(remaining)}</span>
                </div>
              </div>

              {goal.notes && (
                <p className="text-xs text-white/50 italic bg-white/5 border border-white/5 p-3 rounded-2xl">
                  "{goal.notes}"
                </p>
              )}

              {/* Deposit / Withdraw Action */}
              <button
                onClick={() => onOpenDepositModal(goal)}
                className="w-full flex items-center justify-center gap-2 rounded-full bg-white/5 border border-white/10 py-2.5 text-[11px] font-black uppercase tracking-wider text-white hover:bg-white/10 transition"
              >
                <ArrowUpRight className="h-4 w-4 text-[#4ADE80]" />
                <span>Aportar / Resgatar Dinheiro</span>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
