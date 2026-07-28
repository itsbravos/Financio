import React, { useState, useEffect } from 'react';
import { X, Target } from 'lucide-react';
import { Budget, Category } from '../types';

interface BudgetModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (categoryId: string, limit: number, month: string) => void;
  budgetToEdit?: Budget | null;
  categories: Category[];
  currentMonth: string;
}

export const BudgetModal: React.FC<BudgetModalProps> = ({
  isOpen,
  onClose,
  onSave,
  budgetToEdit,
  categories,
  currentMonth,
}) => {
  const [categoryId, setCategoryId] = useState('');
  const [limit, setLimit] = useState('');

  const expenseCategories = categories.filter((c) => c.type === 'expense');

  useEffect(() => {
    if (budgetToEdit) {
      setCategoryId(budgetToEdit.categoryId);
      setLimit(budgetToEdit.limit.toString());
    } else {
      setLimit('');
      if (expenseCategories.length > 0) {
        setCategoryId(expenseCategories[0].id);
      }
    }
  }, [budgetToEdit, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numLimit = parseFloat(limit.replace(',', '.'));
    if (!categoryId || isNaN(numLimit) || numLimit <= 0) return;

    onSave(categoryId, numLimit, currentMonth);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-3xl bg-[#121212] p-6 shadow-2xl transition-all border border-white/10 text-white">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-2">
            <Target className="h-5 w-5 text-[#4ADE80]" />
            <h2 className="text-lg font-black uppercase tracking-tight text-white">
              {budgetToEdit ? 'Editar Teto de Orçamento' : 'Definir Teto de Gastos'}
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
              Categoria *
            </label>
            <select
              value={categoryId}
              disabled={!!budgetToEdit}
              onChange={(e) => setCategoryId(e.target.value)}
              className="mt-1 w-full rounded-2xl border border-white/10 bg-[#1A1A1A] px-4 py-2.5 text-xs font-bold text-white focus:border-white focus:outline-none disabled:opacity-60"
            >
              {expenseCategories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-white/40">
              Limite Mensal (R$) *
            </label>
            <div className="relative mt-1">
              <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-white/40 font-mono font-bold">
                R$
              </span>
              <input
                type="text"
                required
                placeholder="Ex: 1200,00"
                value={limit}
                onChange={(e) => setLimit(e.target.value)}
                className="w-full rounded-2xl border border-white/10 bg-white/5 py-2.5 pl-12 pr-4 text-xl font-mono font-bold text-white focus:border-white focus:outline-none"
              />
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
              Salvar Orçamento
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
