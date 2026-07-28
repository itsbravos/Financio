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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="w-full max-w-sm rounded-3xl bg-[#121212] p-6 shadow-2xl transition-all border border-white/10 text-white">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <h2 className="text-base font-black uppercase tracking-tight text-white">
            {isWithdrawal ? 'Resgatar Valor' : 'Guardar Dinheiro'}
          </h2>
          <button
            onClick={onClose}
            className="rounded-full p-1.5 text-white/40 hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-3 rounded-2xl bg-white/5 p-4 border border-white/5">
          <p className="text-[10px] font-black uppercase tracking-wider text-white/40">Meta Selecionada:</p>
          <p className="text-sm font-black uppercase tracking-wider text-white mt-0.5">{goal.title}</p>
          <p className="text-xs font-mono text-white/60 mt-1">
            Progresso: <span className="font-bold text-white">{formatCurrency(goal.currentAmount)}</span> / {formatCurrency(goal.targetAmount)}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div className="grid grid-cols-2 gap-2 rounded-full bg-white/5 border border-white/10 p-1">
            <button
              type="button"
              onClick={() => setIsWithdrawal(false)}
              className={`flex items-center justify-center gap-1.5 rounded-full py-2 text-[10px] font-black uppercase tracking-wider transition ${
                !isWithdrawal
                  ? 'bg-[#4ADE80] text-black shadow-md'
                  : 'text-white/50 hover:text-white'
              }`}
            >
              <ArrowDownRight className="h-4 w-4" />
              <span>Guardar (+)</span>
            </button>
            <button
              type="button"
              onClick={() => setIsWithdrawal(true)}
              className={`flex items-center justify-center gap-1.5 rounded-full py-2 text-[10px] font-black uppercase tracking-wider transition ${
                isWithdrawal
                  ? 'bg-amber-400 text-black shadow-md'
                  : 'text-white/50 hover:text-white'
              }`}
            >
              <ArrowUpRight className="h-4 w-4" />
              <span>Resgatar (-)</span>
            </button>
          </div>

          <div>
            <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-white/40">
              Valor (R$) *
            </label>
            <input
              type="text"
              required
              autoFocus
              placeholder="0,00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="mt-1 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-2xl font-mono font-bold text-white focus:border-white focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-white/10">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full px-5 py-2.5 text-xs font-black uppercase tracking-wider text-white/50 hover:bg-white/10 hover:text-white"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="rounded-full bg-white px-6 py-2.5 text-[11px] font-black uppercase tracking-widest text-black hover:bg-slate-200 transition shadow-md"
            >
              {isWithdrawal ? 'Resgatar' : 'Aportar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
