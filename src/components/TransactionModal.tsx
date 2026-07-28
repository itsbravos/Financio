import React, { useState, useEffect } from 'react';
import { X, Upload, Sparkles, AlertCircle, Calendar, CreditCard, Tag, DollarSign } from 'lucide-react';
import { Transaction, Category, Account, TransactionType } from '../types';
import { formatCurrency } from '../utils/formatters';

interface TransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (transactionData: Omit<Transaction, 'id'>, id?: string) => void;
  transactionToEdit?: Transaction | null;
  categories: Category[];
  accounts: Account[];
  onOpenReceiptScanner?: () => void;
  prefillData?: Partial<Omit<Transaction, 'id'>> | null;
}

export const TransactionModal: React.FC<TransactionModalProps> = ({
  isOpen,
  onClose,
  onSave,
  transactionToEdit,
  categories,
  accounts,
  onOpenReceiptScanner,
  prefillData,
}) => {
  const [type, setType] = useState<TransactionType>('expense');
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [categoryId, setCategoryId] = useState('');
  const [subcategoryId, setSubcategoryId] = useState('');
  const [accountId, setAccountId] = useState('');
  const [destinationAccountId, setDestinationAccountId] = useState('');
  const [isRecurring, setIsRecurring] = useState(false);
  const [recurrenceFrequency, setRecurrenceFrequency] = useState<'monthly' | 'weekly' | 'yearly'>('monthly');
  const [isInstallments, setIsInstallments] = useState(false);
  const [totalInstallments, setTotalInstallments] = useState('12');
  const [notes, setNotes] = useState('');
  const [receiptUrl, setReceiptUrl] = useState('');

  useEffect(() => {
    if (transactionToEdit) {
      setType(transactionToEdit.type);
      setDescription(transactionToEdit.description);
      setAmount(transactionToEdit.amount.toString());
      setDate(transactionToEdit.date);
      setCategoryId(transactionToEdit.categoryId);
      setSubcategoryId(transactionToEdit.subcategoryId || '');
      setAccountId(transactionToEdit.accountId);
      setDestinationAccountId(transactionToEdit.destinationAccountId || '');
      setIsRecurring(transactionToEdit.isRecurring);
      setRecurrenceFrequency(transactionToEdit.recurrenceFrequency || 'monthly');
      setIsInstallments(!!transactionToEdit.totalInstallments);
      setTotalInstallments((transactionToEdit.totalInstallments || 12).toString());
      setNotes(transactionToEdit.notes || '');
      setReceiptUrl(transactionToEdit.receiptUrl || '');
    } else if (prefillData) {
      if (prefillData.type) setType(prefillData.type);
      if (prefillData.description) setDescription(prefillData.description);
      if (prefillData.amount) setAmount(prefillData.amount.toString());
      if (prefillData.date) setDate(prefillData.date);
      if (prefillData.categoryId) setCategoryId(prefillData.categoryId);
      if (prefillData.subcategoryId) setSubcategoryId(prefillData.subcategoryId);
      if (prefillData.accountId) setAccountId(prefillData.accountId);
      if (prefillData.notes) setNotes(prefillData.notes);
      if (prefillData.receiptUrl) setReceiptUrl(prefillData.receiptUrl);
    } else {
      // Defaults
      setType('expense');
      setDescription('');
      setAmount('');
      setDate(new Date().toISOString().split('T')[0]);
      setIsRecurring(false);
      setIsInstallments(false);
      setNotes('');
      setReceiptUrl('');

      const defaultExpenseCat = categories.find((c) => c.type === 'expense');
      if (defaultExpenseCat) {
        setCategoryId(defaultExpenseCat.id);
        setSubcategoryId(defaultExpenseCat.subcategories[0]?.id || '');
      }
      if (accounts.length > 0) {
        setAccountId(accounts[0].id);
        setDestinationAccountId(accounts[1]?.id || accounts[0].id);
      }
    }
  }, [transactionToEdit, prefillData, isOpen]);

  // Handle category change & set default subcategory
  const handleCategoryChange = (catId: string) => {
    setCategoryId(catId);
    const cat = categories.find((c) => c.id === catId);
    if (cat && cat.subcategories.length > 0) {
      setSubcategoryId(cat.subcategories[0].id);
    } else {
      setSubcategoryId('');
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setReceiptUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const filteredCategories = categories.filter((c) => c.type === (type === 'income' ? 'income' : 'expense'));
  const selectedCategory = categories.find((c) => c.id === categoryId);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = parseFloat(amount.replace(',', '.'));
    if (!description || isNaN(parsedAmount) || parsedAmount <= 0) return;

    onSave(
      {
        description,
        amount: parsedAmount,
        type,
        date,
        categoryId: type === 'transfer' ? 'cat-outros' : categoryId,
        subcategoryId: type === 'transfer' ? undefined : subcategoryId,
        accountId,
        destinationAccountId: type === 'transfer' ? destinationAccountId : undefined,
        isRecurring: type === 'transfer' ? false : isRecurring,
        recurrenceFrequency: isRecurring ? recurrenceFrequency : undefined,
        currentInstallment: isInstallments ? 1 : undefined,
        totalInstallments: isInstallments ? parseInt(totalInstallments, 10) : undefined,
        notes,
        receiptUrl,
      },
      transactionToEdit?.id
    );

    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-3xl bg-[#121212] p-6 shadow-2xl transition-all border border-white/10 text-white max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <h2 className="text-xl font-black uppercase tracking-tight text-white">
            {transactionToEdit ? 'Editar Transação' : 'Nova Transação'}
          </h2>
          <button
            onClick={onClose}
            className="rounded-full p-2 text-white/40 hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* AI Receipt Scanner Quick Button */}
        {!transactionToEdit && onOpenReceiptScanner && (
          <div className="mt-4 rounded-2xl bg-white/5 p-4 border border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Sparkles className="h-5 w-5 text-indigo-300" />
              <div>
                <p className="text-xs font-black uppercase tracking-wider text-white">Escanear Comprovante por IA</p>
                <p className="text-[10px] text-white/50">Preenche valor, data e local automaticamente</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenReceiptScanner();
              }}
              className="rounded-full bg-white px-4 py-1.5 text-[10px] font-black uppercase tracking-widest text-black hover:bg-slate-200 transition"
            >
              Escanear
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {/* Type Selector Tabs */}
          <div className="grid grid-cols-3 gap-1 rounded-full bg-white/5 border border-white/10 p-1">
            <button
              type="button"
              onClick={() => {
                setType('expense');
                const cat = categories.find((c) => c.type === 'expense');
                if (cat) handleCategoryChange(cat.id);
              }}
              className={`rounded-full py-2 text-[11px] font-black uppercase tracking-wider transition ${
                type === 'expense'
                  ? 'bg-[#F87171] text-black shadow-md'
                  : 'text-white/50 hover:text-white'
              }`}
            >
              Despesa
            </button>
            <button
              type="button"
              onClick={() => {
                setType('income');
                const cat = categories.find((c) => c.type === 'income');
                if (cat) handleCategoryChange(cat.id);
              }}
              className={`rounded-full py-2 text-[11px] font-black uppercase tracking-wider transition ${
                type === 'income'
                  ? 'bg-[#4ADE80] text-black shadow-md'
                  : 'text-white/50 hover:text-white'
              }`}
            >
              Receita
            </button>
            <button
              type="button"
              onClick={() => setType('transfer')}
              className={`rounded-full py-2 text-[11px] font-black uppercase tracking-wider transition ${
                type === 'transfer'
                  ? 'bg-indigo-500 text-white shadow-md'
                  : 'text-white/50 hover:text-white'
              }`}
            >
              Transferência
            </button>
          </div>

          {/* Valor */}
          <div>
            <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-white/40">
              Valor (R$) *
            </label>
            <div className="relative mt-1">
              <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-white/40 font-mono font-bold">
                R$
              </span>
              <input
                type="text"
                required
                placeholder="0,00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full rounded-2xl border border-white/10 bg-white/5 py-3 pl-12 pr-4 text-2xl font-mono font-bold text-white focus:border-white focus:outline-none"
              />
            </div>
          </div>

          {/* Descrição */}
          <div>
            <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-white/40">
              Descrição / Local *
            </label>
            <input
              type="text"
              required
              placeholder="Ex: Supermercado Carrefour, Salário, Aluguel..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-semibold text-white focus:border-white focus:outline-none"
            />
          </div>

          {/* Data e Conta */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-white/40">
                Data *
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="mt-1 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-xs font-mono font-bold text-white focus:border-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-white/40">
                {type === 'transfer' ? 'Conta de Origem' : 'Conta / Cartão *'}
              </label>
              <select
                value={accountId}
                onChange={(e) => setAccountId(e.target.value)}
                className="mt-1 w-full rounded-2xl border border-white/10 bg-[#1A1A1A] px-4 py-2.5 text-xs font-bold text-white focus:border-white focus:outline-none"
              >
                {accounts.map((acc) => (
                  <option key={acc.id} value={acc.id}>
                    {acc.name} ({formatCurrency(acc.balance)})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Transfer Destination Account */}
          {type === 'transfer' && (
            <div>
              <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-white/40">
                Conta de Destino *
              </label>
              <select
                value={destinationAccountId}
                onChange={(e) => setDestinationAccountId(e.target.value)}
                className="mt-1 w-full rounded-2xl border border-white/10 bg-[#1A1A1A] px-4 py-2.5 text-xs font-bold text-white focus:border-white focus:outline-none"
              >
                {accounts
                  .filter((a) => a.id !== accountId)
                  .map((acc) => (
                    <option key={acc.id} value={acc.id}>
                      {acc.name} ({formatCurrency(acc.balance)})
                    </option>
                  ))}
              </select>
            </div>
          )}

          {/* Categoria e Subcategoria (para Despesa/Receita) */}
          {type !== 'transfer' && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-white/40">
                  Categoria *
                </label>
                <select
                  value={categoryId}
                  onChange={(e) => handleCategoryChange(e.target.value)}
                  className="mt-1 w-full rounded-2xl border border-white/10 bg-[#1A1A1A] px-4 py-2.5 text-xs font-bold text-white focus:border-white focus:outline-none"
                >
                  {filteredCategories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-white/40">
                  Subcategoria
                </label>
                <select
                  value={subcategoryId}
                  onChange={(e) => setSubcategoryId(e.target.value)}
                  className="mt-1 w-full rounded-2xl border border-white/10 bg-[#1A1A1A] px-4 py-2.5 text-xs font-bold text-white focus:border-white focus:outline-none"
                >
                  <option value="">Nenhuma</option>
                  {selectedCategory?.subcategories.map((sub) => (
                    <option key={sub.id} value={sub.id}>
                      {sub.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {/* Opções de Recorrência e Parcelamento (Apenas Despesa/Receita) */}
          {type !== 'transfer' && (
            <div className="space-y-3 rounded-2xl bg-white/5 p-4 border border-white/5">
              {/* Toggle Recorrente */}
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-black uppercase tracking-wider text-white">🔄 Lançamento Recorrente</span>
                  <p className="text-[10px] text-white/50">Repete todo mês (Aluguel, Assinaturas, Salário)</p>
                </div>
                <input
                  type="checkbox"
                  checked={isRecurring}
                  onChange={(e) => {
                    setIsRecurring(e.target.checked);
                    if (e.target.checked) setIsInstallments(false);
                  }}
                  className="h-4 w-4 rounded bg-white/10 border-white/20 text-white accent-white focus:ring-0"
                />
              </div>

              {isRecurring && (
                <div className="pt-2 border-t border-white/10">
                  <label className="block text-[10px] font-black uppercase tracking-wider text-white/40">Frequência</label>
                  <select
                    value={recurrenceFrequency}
                    onChange={(e) => setRecurrenceFrequency(e.target.value as any)}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-[#1A1A1A] px-3 py-1.5 text-xs font-bold text-white"
                  >
                    <option value="monthly">Mensal</option>
                    <option value="weekly">Semanal</option>
                    <option value="yearly">Anual</option>
                  </select>
                </div>
              )}

              {/* Toggle Parcelamento */}
              {type === 'expense' && !isRecurring && (
                <div className="pt-2 border-t border-white/10 flex items-center justify-between">
                  <div>
                    <span className="text-xs font-black uppercase tracking-wider text-white">🔢 Compra Parcelada</span>
                    <p className="text-[10px] text-white/50">Distribui em 2x a 24x nos meses seguintes</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={isInstallments}
                    onChange={(e) => setIsInstallments(e.target.checked)}
                    className="h-4 w-4 rounded bg-white/10 border-white/20 text-white accent-white focus:ring-0"
                  />
                </div>
              )}

              {isInstallments && type === 'expense' && (
                <div className="pt-2 border-t border-white/10">
                  <label className="block text-[10px] font-black uppercase tracking-wider text-white/40">
                    Número de Parcelas
                  </label>
                  <select
                    value={totalInstallments}
                    onChange={(e) => setTotalInstallments(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-[#1A1A1A] px-3 py-1.5 text-xs font-mono font-bold text-white"
                  >
                    {[2, 3, 4, 5, 6, 8, 10, 12, 18, 24].map((num) => (
                      <option key={num} value={num}>
                        {num}x de {amount ? formatCurrency(parseFloat(amount.replace(',', '.')) / num) : 'R$ 0,00'}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          )}

          {/* Anexo de Comprovante & Notas */}
          <div className="space-y-3">
            <div>
              <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-white/40">
                Observações
              </label>
              <textarea
                rows={2}
                placeholder="Detalhes adicionais, número da nota fiscal..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="mt-1 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-white focus:border-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-white/40">
                Comprovante / Recibo
              </label>
              <div className="mt-1 flex items-center gap-3">
                <label className="flex cursor-pointer items-center gap-2 rounded-full border border-dashed border-white/20 px-4 py-2 text-xs font-black uppercase tracking-wider text-white hover:bg-white/10 transition">
                  <Upload className="h-4 w-4 text-white/50" />
                  <span>{receiptUrl ? 'Alterar foto' : 'Anexar imagem'}</span>
                  <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                </label>
                {receiptUrl && (
                  <div className="flex items-center gap-2">
                    <img src={receiptUrl} alt="Comprovante" className="h-9 w-9 rounded-xl object-cover border border-white/20" />
                    <button
                      type="button"
                      onClick={() => setReceiptUrl('')}
                      className="text-xs text-[#F87171] hover:underline font-bold"
                    >
                      Remover
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="mt-6 flex justify-end gap-3 pt-4 border-t border-white/10">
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
              {transactionToEdit ? 'Salvar Alterações' : 'Adicionar Transação'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
