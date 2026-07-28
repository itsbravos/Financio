import React, { useState, useEffect } from 'react';
import { X, CreditCard, Wallet, Landmark, Banknote } from 'lucide-react';
import { Account, AccountType, CurrencyCode } from '../types';
import { CURRENCY_NAMES } from '../utils/formatters';

interface AccountModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (accountData: Omit<Account, 'id'>, id?: string) => void;
  accountToEdit?: Account | null;
}

export const AccountModal: React.FC<AccountModalProps> = ({
  isOpen,
  onClose,
  onSave,
  accountToEdit,
}) => {
  const [name, setName] = useState('');
  const [type, setType] = useState<AccountType>('checking');
  const [balance, setBalance] = useState('');
  const [currency, setCurrency] = useState<CurrencyCode>('BRL');
  const [color, setColor] = useState('#10B981');
  const [icon, setIcon] = useState('Building2');
  const [closingDay, setClosingDay] = useState('22');
  const [dueDay, setDueDay] = useState('5');
  const [creditLimit, setCreditLimit] = useState('5000');

  useEffect(() => {
    if (accountToEdit) {
      setName(accountToEdit.name);
      setType(accountToEdit.type);
      setBalance(accountToEdit.balance.toString());
      setCurrency(accountToEdit.currency || 'BRL');
      setColor(accountToEdit.color);
      setIcon(accountToEdit.icon);
      if (accountToEdit.type === 'credit_card') {
        setClosingDay((accountToEdit.closingDay || 22).toString());
        setDueDay((accountToEdit.dueDay || 5).toString());
        setCreditLimit((accountToEdit.creditLimit || 5000).toString());
      }
    } else {
      setName('');
      setType('checking');
      setBalance('0');
      setCurrency('BRL');
      setColor('#3B82F6');
      setIcon('Building2');
      setClosingDay('22');
      setDueDay('5');
      setCreditLimit('5000');
    }
  }, [accountToEdit, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numBalance = parseFloat(balance.replace(',', '.'));
    if (!name || isNaN(numBalance)) return;

    onSave(
      {
        name,
        type,
        balance: numBalance,
        currency,
        color,
        icon,
        closingDay: type === 'credit_card' ? parseInt(closingDay, 10) : undefined,
        dueDay: type === 'credit_card' ? parseInt(dueDay, 10) : undefined,
        creditLimit: type === 'credit_card' ? parseFloat(creditLimit.replace(',', '.')) : undefined,
      },
      accountToEdit?.id
    );

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-3xl bg-[#121212] p-6 shadow-2xl transition-all border border-white/10 text-white max-h-[90vh] overflow-y-auto no-scrollbar">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <h2 className="text-lg font-black uppercase tracking-tight text-white">
            {accountToEdit ? 'Editar Conta' : 'Nova Conta / Cartão'}
          </h2>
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
              Nome da Conta / Banco *
            </label>
            <input
              type="text"
              required
              placeholder="Ex: Itaú, Nubank, Wise USD, Revolut..."
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-semibold text-white focus:border-white focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-white/40">
                Tipo de Conta *
              </label>
              <select
                value={type}
                onChange={(e) => {
                  const newType = e.target.value as AccountType;
                  setType(newType);
                  if (newType === 'credit_card') setIcon('CreditCard');
                  else if (newType === 'checking') setIcon('Building2');
                  else if (newType === 'savings') setIcon('Wallet');
                  else setIcon('Banknote');
                }}
                className="mt-1 w-full rounded-2xl border border-white/10 bg-[#1A1A1A] px-3 py-2 text-xs font-bold text-white focus:border-white focus:outline-none"
              >
                <option value="checking">Conta Corrente</option>
                <option value="credit_card">Cartão de Crédito</option>
                <option value="savings">Investimento / Caixinha</option>
                <option value="cash">Carteira (Dinheiro)</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-white/40">
                Moeda *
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
              {type === 'credit_card' ? 'Valor Fatura Atual *' : 'Saldo Inicial *'}
            </label>
            <input
              type="text"
              required
              placeholder="0,00"
              value={balance}
              onChange={(e) => setBalance(e.target.value)}
              className="mt-1 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-xl font-mono font-bold text-white focus:border-white focus:outline-none"
            />
            {type === 'credit_card' && (
              <p className="mt-1 text-[10px] text-white/40">Valores de fatura são armazenados como despesas acumuladas.</p>
            )}
          </div>

          {type === 'credit_card' && (
            <div className="space-y-3 rounded-2xl bg-white/5 p-4 border border-white/5">
              <span className="text-xs font-black uppercase tracking-wider text-white">💳 Configurações do Cartão</span>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-wider text-white/40">Fechamento</label>
                  <input
                    type="number"
                    min="1"
                    max="31"
                    value={closingDay}
                    onChange={(e) => setClosingDay(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-mono font-bold text-white"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-wider text-white/40">Vencimento</label>
                  <input
                    type="number"
                    min="1"
                    max="31"
                    value={dueDay}
                    onChange={(e) => setDueDay(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-mono font-bold text-white"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-wider text-white/40">Limite</label>
                  <input
                    type="text"
                    value={creditLimit}
                    onChange={(e) => setCreditLimit(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-mono font-bold text-white"
                  />
                </div>
              </div>
            </div>
          )}

          <div>
            <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-white/40">
              Cor de Destaque
            </label>
            <div className="mt-2 flex items-center gap-2">
              {['#10B981', '#3B82F6', '#8B5CF6', '#EC4899', '#EF4444', '#F59E0B', '#820AD1', '#EC4D13', '#6B7280'].map((c) => (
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
              Salvar Conta
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

