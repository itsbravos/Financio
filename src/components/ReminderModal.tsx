import React, { useState, useEffect } from 'react';
import { X, Bell, Calendar, DollarSign, Tag, CreditCard } from 'lucide-react';
import { Reminder, Category, Account, CurrencyCode } from '../types';
import { CURRENCY_NAMES } from '../utils/formatters';

interface ReminderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (reminderData: Omit<Reminder, 'id'>, id?: string) => void;
  reminderToEdit?: Reminder | null;
  categories: Category[];
  accounts: Account[];
}

export const ReminderModal: React.FC<ReminderModalProps> = ({
  isOpen,
  onClose,
  onSave,
  reminderToEdit,
  categories,
  accounts,
}) => {
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<'expense' | 'income'>('expense');
  const [dueDate, setDueDate] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [accountId, setAccountId] = useState('');
  const [currency, setCurrency] = useState<CurrencyCode>('BRL');
  const [reminderDaysBefore, setReminderDaysBefore] = useState<number>(2);
  const [recurrence, setRecurrence] = useState<'none' | 'monthly' | 'weekly' | 'yearly'>('monthly');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (reminderToEdit) {
      setTitle(reminderToEdit.title);
      setAmount(reminderToEdit.amount.toString());
      setType(reminderToEdit.type);
      setDueDate(reminderToEdit.dueDate);
      setCategoryId(reminderToEdit.categoryId || '');
      setAccountId(reminderToEdit.accountId || '');
      setCurrency(reminderToEdit.currency || 'BRL');
      setReminderDaysBefore(reminderToEdit.reminderDaysBefore ?? 2);
      setRecurrence(reminderToEdit.recurrence || 'monthly');
      setNotes(reminderToEdit.notes || '');
    } else {
      const today = new Date().toISOString().split('T')[0];
      setTitle('');
      setAmount('');
      setType('expense');
      setDueDate(today);
      setCategoryId(categories.length > 0 ? categories[0].id : '');
      setAccountId(accounts.length > 0 ? accounts[0].id : '');
      setCurrency('BRL');
      setReminderDaysBefore(2);
      setRecurrence('monthly');
      setNotes('');
    }
  }, [reminderToEdit, isOpen, categories, accounts]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = parseFloat(amount.replace(',', '.'));
    if (!title || isNaN(numAmount) || numAmount <= 0 || !dueDate) return;

    onSave(
      {
        title,
        amount: numAmount,
        type,
        dueDate,
        categoryId: categoryId || undefined,
        accountId: accountId || undefined,
        currency,
        isPaid: reminderToEdit ? reminderToEdit.isPaid : false,
        reminderDaysBefore,
        recurrence,
        notes,
      },
      reminderToEdit?.id
    );

    onClose();
  };

  const filteredCategories = categories.filter((c) => c.type === type);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-3xl bg-[#121212] p-6 shadow-2xl transition-all border border-white/10 text-white max-h-[90vh] overflow-y-auto no-scrollbar">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-2">
            <Bell className="h-5 w-5 text-[#F59E0B]" />
            <h2 className="text-lg font-black uppercase tracking-tight text-white">
              {reminderToEdit ? 'Editar Lembrete' : 'Novo Lembrete de Pagamento'}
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
          {/* Type Toggle: Expense vs Income */}
          <div className="grid grid-cols-2 gap-2 rounded-full bg-white/5 border border-white/10 p-1">
            <button
              type="button"
              onClick={() => {
                setType('expense');
                const cat = categories.find((c) => c.type === 'expense');
                if (cat) setCategoryId(cat.id);
              }}
              className={`rounded-full py-2 text-[10px] font-black uppercase tracking-wider transition ${
                type === 'expense'
                  ? 'bg-rose-500/20 text-[#F87171] border border-rose-500/40 shadow-sm'
                  : 'text-white/50 hover:text-white'
              }`}
            >
              Conta a Pagar (Despesa)
            </button>
            <button
              type="button"
              onClick={() => {
                setType('income');
                const cat = categories.find((c) => c.type === 'income');
                if (cat) setCategoryId(cat.id);
              }}
              className={`rounded-full py-2 text-[10px] font-black uppercase tracking-wider transition ${
                type === 'income'
                  ? 'bg-emerald-500/20 text-[#4ADE80] border border-emerald-500/40 shadow-sm'
                  : 'text-white/50 hover:text-white'
              }`}
            >
              Valor a Receber (Receita)
            </button>
          </div>

          <div>
            <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-white/40">
              Descrição / Título do Lembrete *
            </label>
            <input
              type="text"
              required
              placeholder="Ex: Fatura Cartão, Conta de Luz, Aluguel, Salário..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-semibold text-white focus:border-white focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-white/40">
                Valor Previsto *
              </label>
              <input
                type="text"
                required
                placeholder="0,00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="mt-1 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-base font-mono font-bold text-white focus:border-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-white/40">
                Moeda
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

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-white/40">
                Data do Vencimento *
              </label>
              <input
                type="date"
                required
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="mt-1 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-xs font-mono font-bold text-white focus:border-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-white/40">
                Avisar Com Antecedência
              </label>
              <select
                value={reminderDaysBefore}
                onChange={(e) => setReminderDaysBefore(Number(e.target.value))}
                className="mt-1 w-full rounded-2xl border border-white/10 bg-[#1A1A1A] px-3 py-2 text-xs font-bold text-white focus:border-white focus:outline-none"
              >
                <option value={0}>No dia do vencimento</option>
                <option value={1}>1 dia antes</option>
                <option value={2}>2 dias antes</option>
                <option value={3}>3 dias antes</option>
                <option value={5}>5 dias antes</option>
                <option value={7}>1 semana antes</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-white/40">
                Categoria
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="mt-1 w-full rounded-2xl border border-white/10 bg-[#1A1A1A] px-3 py-2 text-xs font-bold text-white focus:border-white focus:outline-none"
              >
                <option value="">Sem categoria</option>
                {filteredCategories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-white/40">
                Conta Associada
              </label>
              <select
                value={accountId}
                onChange={(e) => setAccountId(e.target.value)}
                className="mt-1 w-full rounded-2xl border border-white/10 bg-[#1A1A1A] px-3 py-2 text-xs font-bold text-white focus:border-white focus:outline-none"
              >
                <option value="">Nenhuma conta específica</option>
                {accounts.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name} ({a.currency || 'BRL'})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-white/40">
              Repetição / Recorrência
            </label>
            <select
              value={recurrence}
              onChange={(e) => setRecurrence(e.target.value as any)}
              className="mt-1 w-full rounded-2xl border border-white/10 bg-[#1A1A1A] px-4 py-2.5 text-xs font-bold text-white focus:border-white focus:outline-none"
            >
              <option value="none">Apenas uma vez</option>
              <option value="monthly">Mensalmente</option>
              <option value="weekly">Semanalmente</option>
              <option value="yearly">Anualmente</option>
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-white/40">
              Observações
            </label>
            <textarea
              rows={2}
              placeholder="Código de barras, chave Pix ou detalhes do pagamento..."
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
              Salvar Lembrete
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
