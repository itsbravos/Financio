import React, { useState } from 'react';
import { X, ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { Goal } from '../types';
import { formatCurrency } from '../utils/formatters';

interface DepositGoalModalProps {
  isOpen: boolean;
  onClose: () => void;
  goal: Goal | null;
  onDeposit: (goalId: string, amount: number, isWithdrawal: boolean) => void;
}

export const DepositGoalModal: React.FC<DepositGoalModalProps> = ({
  isOpen,
  onClose,
  goal,
  onDeposit,
}) => {
  const [amount, setAmount] = useState('');
  const [isWithdrawal, setIsWithdrawal] = useState(false);

  if (!isOpen || !goal) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = parseFloat(amount.replace(',', '.'));
    if (isNaN(numAmount) || numAmount <= 0) return;

    onDeposit(goal.id, numAmount, isWithdrawal);
    setAmount('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-sm rounded-2xl bg-surface p-6 shadow-xl transition-all border border-line text-fg">
        <div className="flex items-center justify-between border-b border-line pb-4">
          <h2 className="text-base font-semibold tracking-tight text-fg">
            {isWithdrawal ? 'Resgatar Valor' : 'Guardar Dinheiro'}
          </h2>
          <button
            onClick={onClose}
            className="rounded-full p-1.5 text-faint hover:bg-fg/10 hover:text-fg"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-3 rounded-xl bg-fg/5 p-4 border border-line">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-faint">Meta Selecionada:</p>
          <p className="text-sm font-semibold text-fg mt-0.5">{goal.title}</p>
          <p className="text-xs tabular-nums text-muted mt-1">
            Progresso: <span className="font-bold text-fg">{formatCurrency(goal.currentAmount)}</span> / {formatCurrency(goal.targetAmount)}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div className="grid grid-cols-2 gap-2 rounded-full bg-fg/5 border border-line p-1">
            <button
              type="button"
              onClick={() => setIsWithdrawal(false)}
              className={`flex items-center justify-center gap-1.5 rounded-full py-2 text-[11px] font-semibold uppercase tracking-wider transition ${
                !isWithdrawal
                  ? 'bg-income text-on-primary shadow-sm'
                  : 'text-muted hover:text-fg'
              }`}
            >
              <ArrowDownRight className="h-4 w-4" />
              <span>Guardar (+)</span>
            </button>
            <button
              type="button"
              onClick={() => setIsWithdrawal(true)}
              className={`flex items-center justify-center gap-1.5 rounded-full py-2 text-[11px] font-semibold uppercase tracking-wider transition ${
                isWithdrawal
                  ? 'bg-warning text-on-primary shadow-sm'
                  : 'text-muted hover:text-fg'
              }`}
            >
              <ArrowUpRight className="h-4 w-4" />
              <span>Resgatar (-)</span>
            </button>
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-faint">
              Valor (R$) *
            </label>
            <input
              type="text"
              required
              autoFocus
              placeholder="0,00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="mt-1 w-full rounded-xl border border-line bg-fg/5 px-4 py-2.5 text-2xl tabular-nums font-bold text-fg focus:border-primary focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-line">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full px-5 py-2.5 text-xs font-semibold text-muted hover:bg-fg/10 hover:text-fg"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="rounded-full bg-primary px-6 py-2.5 text-xs font-semibold text-on-primary hover:bg-primary-hover transition shadow-sm"
            >
              {isWithdrawal ? 'Resgatar' : 'Aportar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
