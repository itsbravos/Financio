import React, { useState, useEffect } from 'react';
import { X, Target, ShieldCheck, Plane, CarFront, Home, Gift, Wallet, Landmark } from 'lucide-react';
import { Goal, Account, CurrencyCode } from '../types';
import { CURRENCY_NAMES } from '../utils/formatters';

interface GoalModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (goalData: Omit<Goal, 'id'>, id?: string) => void;
  goalToEdit?: Goal | null;
  accounts: Account[];
}

export const GoalModal: React.FC<GoalModalProps> = ({
  isOpen,
  onClose,
  onSave,
  goalToEdit,
  accounts,
}) => {
  const [title, setTitle] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [currentAmount, setCurrentAmount] = useState('0');
  const [targetDate, setTargetDate] = useState('2026-12-31');
  const [accountType, setAccountType] = useState<'unassigned' | 'dedicated'>('unassigned');
  const [accountId, setAccountId] = useState<string>('');
  const [currency, setCurrency] = useState<CurrencyCode>('BRL');
  const [color, setColor] = useState('#10B981');
  const [icon, setIcon] = useState('ShieldCheck');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (goalToEdit) {
      setTitle(goalToEdit.title);
      setTargetAmount(goalToEdit.targetAmount.toString());
      setCurrentAmount(goalToEdit.currentAmount.toString());
      setTargetDate(goalToEdit.targetDate);
      setAccountType(goalToEdit.accountType || 'unassigned');
      setAccountId(goalToEdit.accountId || '');
      setCurrency(goalToEdit.currency || 'BRL');
      setColor(goalToEdit.color);
      setIcon(goalToEdit.icon);
      setNotes(goalToEdit.notes || '');
    } else {
      setTitle('');
      setTargetAmount('');
      setCurrentAmount('0');
      setTargetDate('2026-12-31');
      setAccountType('unassigned');
      setAccountId('');
      setCurrency('BRL');
      setColor('#10B981');
      setIcon('ShieldCheck');
      setNotes('');
    }
  }, [goalToEdit, isOpen]);

  // When selecting a dedicated account, automatically update currency and balance if available
  const handleAccountChange = (accId: string) => {
    setAccountId(accId);
    const selected = accounts.find((a) => a.id === accId);
    if (selected) {
      if (selected.currency) setCurrency(selected.currency);
      setCurrentAmount(Math.max(0, selected.balance).toString());
    }
  };

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numTarget = parseFloat(targetAmount.replace(',', '.'));
    const numCurrent = parseFloat(currentAmount.replace(',', '.'));
    if (!title || isNaN(numTarget) || numTarget <= 0) return;

    onSave(
      {
        title,
        targetAmount: numTarget,
        currentAmount: isNaN(numCurrent) ? 0 : numCurrent,
        targetDate,
        accountType,
        accountId: accountType === 'dedicated' ? accountId : undefined,
        currency,
        color,
        icon,
        notes,
      },
      goalToEdit?.id
    );

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-3xl bg-[#121212] p-6 shadow-2xl transition-all border border-white/10 text-white max-h-[90vh] overflow-y-auto no-scrollbar">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-2">
            <Target className="h-5 w-5 text-[#4ADE80]" />
            <h2 className="text-lg font-black uppercase tracking-tight text-white">
              {goalToEdit ? 'Editar Meta' : 'Nova Meta de Economia'}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-1.5 text-white/40 hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-white/40">
              Nome da Meta *
            </label>
            <input
              type="text"
              required
              placeholder="Ex: Reserva de Emergência, Viagem, Carro Novo..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-semibold text-white focus:border-white focus:outline-none"
            />
          </div>

          {/* Savings Mode: Unassigned vs Dedicated Account */}
          <div className="space-y-2">
            <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-white/40">
              Rastreamento de Progresso *
            </label>
            <div className="grid grid-cols-2 gap-2 rounded-full bg-white/5 border border-white/10 p-1">
              <button
                type="button"
                onClick={() => {
                  setAccountType('unassigned');
                  setAccountId('');
                }}
                className={`flex items-center justify-center gap-1.5 rounded-full py-2 text-[10px] font-black uppercase tracking-wider transition ${
                  accountType === 'unassigned'
                    ? 'bg-white text-black shadow-md'
                    : 'text-white/50 hover:text-white'
                }`}
              >
                <Wallet className="h-3.5 w-3.5" />
                <span>Reserva Livre</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setAccountType('dedicated');
                  if (accounts.length > 0 && !accountId) {
                    handleAccountChange(accounts[0].id);
                  }
                }}
                className={`flex items-center justify-center gap-1.5 rounded-full py-2 text-[10px] font-black uppercase tracking-wider transition ${
                  accountType === 'dedicated'
                    ? 'bg-white text-black shadow-md'
                    : 'text-white/50 hover:text-white'
                }`}
              >
                <Landmark className="h-3.5 w-3.5" />
                <span>Conta Dedicada</span>
              </button>
            </div>
            <p className="text-[11px] text-white/40 px-1">
              {accountType === 'dedicated'
                ? 'Sincroniza o saldo de uma conta ou caixinha específica com o objetivo.'
                : 'Acompanha o valor acumulado através de aportes avulsos da reserva de economia.'}
            </p>
          </div>

          {accountType === 'dedicated' && (
            <div>
              <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-white/40">
                Selecione a Conta ou Caixinha Dedicada
              </label>
              <select
                value={accountId}
                onChange={(e) => handleAccountChange(e.target.value)}
                className="mt-1 w-full rounded-2xl border border-white/10 bg-[#1A1A1A] px-4 py-2.5 text-xs font-bold text-white focus:border-white focus:outline-none"
              >
                {accounts.map((acc) => (
                  <option key={acc.id} value={acc.id}>
                    {acc.name} ({acc.currency || 'BRL'}) - Saldo: {acc.balance.toFixed(2)}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-white/40">
                Valor Objetivo *
              </label>
              <input
                type="text"
                required
                placeholder="10000,00"
                value={targetAmount}
                onChange={(e) => setTargetAmount(e.target.value)}
                className="mt-1 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-base font-mono font-bold text-white focus:border-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-white/40">
                Valor Acumulado
              </label>
              <input
                type="text"
                placeholder="0,00"
                value={currentAmount}
                onChange={(e) => setCurrentAmount(e.target.value)}
                className="mt-1 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-base font-mono font-bold text-white focus:border-white focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-white/40">
                Data Limite Desejada *
              </label>
              <input
                type="date"
                required
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
                className="mt-1 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-xs font-mono font-bold text-white focus:border-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-white/40">
                Moeda da Meta
              </label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                className="mt-1 w-full rounded-2xl border border-white/10 bg-[#1A1A1A] px-3 py-2 text-xs font-bold text-white focus:border-white focus:outline-none"
              >
                {(Object.keys(CURRENCY_NAMES) as CurrencyCode[]).map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-white/40">
              Ícone da Meta
            </label>
            <div className="mt-2 flex items-center gap-2">
              {[
                { name: 'ShieldCheck', label: 'Reserva' },
                { name: 'Plane', label: 'Viagem' },
                { name: 'CarFront', label: 'Carro' },
                { name: 'Home', label: 'Casa' },
                { name: 'Gift', label: 'Sonho' },
              ].map((ic) => (
                <button
                  key={ic.name}
                  type="button"
                  onClick={() => setIcon(ic.name)}
                  className={`rounded-xl px-3 py-2 border text-[10px] font-black uppercase tracking-wider transition ${
                    icon === ic.name
                      ? 'border-white bg-white text-black'
                      : 'border-white/10 bg-white/5 text-white/60 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {ic.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-white/40">
              Cor
            </label>
            <div className="mt-2 flex items-center gap-2">
              {['#10B981', '#3B82F6', '#8B5CF6', '#EC4899', '#F59E0B'].map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={`h-7 w-7 rounded-full border-2 transition ${
                    color === c ? 'border-white scale-110' : 'border-transparent'
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-white/40">
              Anotações / Estratégia
            </label>
            <textarea
              rows={2}
              placeholder="Onde será investido, rendimento mensal..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="mt-1 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-white focus:border-white focus:outline-none"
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
              Salvar Meta
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

