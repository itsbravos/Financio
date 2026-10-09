import React, { useState, useEffect } from 'react';
import { X, Upload, Sparkles, Repeat, Layers } from 'lucide-react';
import { Transaction, Category, Account, TransactionType } from '../types';
import { formatCurrency, formatDate } from '../utils/formatters';
import { getRecurrenceDates, MAX_RECURRENCE_OCCURRENCES } from '../utils/recurrence';
import { isTransactionPending, todayISO } from '../utils/balances';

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
  const [recurrenceEndDate, setRecurrenceEndDate] = useState('');
  const [isInstallments, setIsInstallments] = useState(false);
  const [totalInstallments, setTotalInstallments] = useState('12');
  const [isPaid, setIsPaid] = useState(true);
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
      setRecurrenceEndDate(transactionToEdit.recurrenceEndDate || '');
      setIsInstallments(!!transactionToEdit.totalInstallments);
      setTotalInstallments((transactionToEdit.totalInstallments || 12).toString());
      setIsPaid(!isTransactionPending(transactionToEdit));
      setNotes(transactionToEdit.notes || '');
      setReceiptUrl(transactionToEdit.receiptUrl || '');
    } else if (prefillData) {
      if (prefillData.type) setType(prefillData.type);
      if (prefillData.description) setDescription(prefillData.description);
      if (prefillData.amount) setAmount(prefillData.amount.toString());
      if (prefillData.date) setDate(prefillData.date);
      setIsPaid((prefillData.date || todayISO()) <= todayISO());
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
      setIsPaid(true);
      setIsRecurring(false);
      setRecurrenceFrequency('monthly');
      setRecurrenceEndDate('');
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

  // A future date starts as pending and a past one as paid; the checkbox can still override it
  const handleDateChange = (value: string) => {
    setDate(value);
    if (value) setIsPaid(value <= todayISO());
  };

  // Installments of an existing plan keep their number; the plan is not generated again
  const isExistingInstallment = !!transactionToEdit?.totalInstallments;

  // A series that was already replicated keeps its end date; editing one entry does not replicate again
  const seriesAlreadyReplicated = !!(transactionToEdit?.isRecurring && transactionToEdit.recurrenceEndDate);
  // Recurring entries saved before the end date existed can still be edited without one
  const recurrenceEndRequired = !transactionToEdit?.isRecurring;
  const recurrenceEndInvalid = isRecurring && !!recurrenceEndDate && recurrenceEndDate < date;
  const recurrenceDates =
    isRecurring && recurrenceEndDate && !recurrenceEndInvalid
      ? getRecurrenceDates(date, recurrenceEndDate, recurrenceFrequency)
      : [];
  const recurrenceTruncated =
    recurrenceDates.length === MAX_RECURRENCE_OCCURRENCES &&
    getRecurrenceDates(recurrenceDates[recurrenceDates.length - 1], recurrenceEndDate, recurrenceFrequency).length > 1;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = parseFloat(amount.replace(',', '.'));
    if (!description || isNaN(parsedAmount) || parsedAmount <= 0) return;
    const recurring = type === 'transfer' ? false : isRecurring;
    if (recurring && ((recurrenceEndRequired && !recurrenceEndDate) || recurrenceEndInvalid)) return;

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
        isRecurring: recurring,
        recurrenceFrequency: recurring ? recurrenceFrequency : undefined,
        recurrenceEndDate: recurring && recurrenceEndDate ? recurrenceEndDate : undefined,
        currentInstallment: isInstallments && !recurring ? 1 : undefined,
        totalInstallments: isInstallments && !recurring ? parseInt(totalInstallments, 10) : undefined,
        notes,
        receiptUrl,
        isPaid,
      },
      transactionToEdit?.id
    );

    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl bg-surface p-6 shadow-xl transition-all border border-line text-fg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-line pb-4">
          <h2 className="text-xl font-bold tracking-tight text-fg">
            {transactionToEdit ? 'Editar Transação' : 'Nova Transação'}
          </h2>
          <button
            onClick={onClose}
            className="rounded-full p-2 text-faint hover:bg-fg/10 hover:text-fg"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* AI Receipt Scanner Quick Button */}
        {!transactionToEdit && onOpenReceiptScanner && (
          <div className="mt-4 rounded-xl bg-fg/5 p-4 border border-line flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Sparkles className="h-5 w-5 text-primary" />
              <div>
                <p className="text-xs font-semibold text-fg">Escanear Comprovante por IA</p>
                <p className="text-[11px] text-muted">Preenche valor, data e local automaticamente</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenReceiptScanner();
              }}
              className="rounded-full bg-primary px-4 py-1.5 text-xs font-semibold text-on-primary hover:bg-primary-hover transition"
            >
              Escanear
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {/* Type Selector Tabs */}
          <div className="grid grid-cols-3 gap-1 rounded-full bg-fg/5 border border-line p-1">
            <button
              type="button"
              onClick={() => {
                setType('expense');
                const cat = categories.find((c) => c.type === 'expense');
                if (cat) handleCategoryChange(cat.id);
              }}
              className={`rounded-full py-2 text-xs font-semibold transition ${
                type === 'expense'
                  ? 'bg-expense text-on-primary shadow-sm'
                  : 'text-muted hover:text-fg'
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
              className={`rounded-full py-2 text-xs font-semibold transition ${
                type === 'income'
                  ? 'bg-income text-on-primary shadow-sm'
                  : 'text-muted hover:text-fg'
              }`}
            >
              Receita
            </button>
            <button
              type="button"
              onClick={() => setType('transfer')}
              className={`rounded-full py-2 text-xs font-semibold transition ${
                type === 'transfer'
                  ? 'bg-primary text-on-primary shadow-sm'
                  : 'text-muted hover:text-fg'
              }`}
            >
              Transferência
            </button>
          </div>

          {/* Valor */}
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-faint">
              Valor (R$) *
            </label>
            <div className="relative mt-1">
              <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-faint tabular-nums font-bold">
                R$
              </span>
              <input
                type="text"
                required
                placeholder="0,00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full rounded-xl border border-line bg-fg/5 py-3 pl-12 pr-4 text-2xl tabular-nums font-bold text-fg focus:border-primary focus:outline-none"
              />
            </div>
          </div>

          {/* Descrição */}
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-faint">
              Descrição / Local *
            </label>
            <input
              type="text"
              required
              placeholder="Ex: Supermercado Carrefour, Salário, Aluguel..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1 w-full rounded-xl border border-line bg-fg/5 px-4 py-2.5 text-sm font-semibold text-fg focus:border-primary focus:outline-none"
            />
          </div>

          {/* Data e Conta */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-faint">
                Data *
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => handleDateChange(e.target.value)}
                className="mt-1 w-full rounded-xl border border-line bg-fg/5 px-4 py-2.5 text-xs tabular-nums font-bold text-fg focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-faint">
                {type === 'transfer' ? 'Conta de Origem' : 'Conta / Cartão *'}
              </label>
              <select
                value={accountId}
                onChange={(e) => setAccountId(e.target.value)}
                className="mt-1 w-full rounded-xl border border-line bg-surface-2 px-4 py-2.5 text-xs font-bold text-fg focus:border-primary focus:outline-none"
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
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-faint">
                Conta de Destino *
              </label>
              <select
                value={destinationAccountId}
                onChange={(e) => setDestinationAccountId(e.target.value)}
                className="mt-1 w-full rounded-xl border border-line bg-surface-2 px-4 py-2.5 text-xs font-bold text-fg focus:border-primary focus:outline-none"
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
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-faint">
                  Categoria *
                </label>
                <select
                  value={categoryId}
                  onChange={(e) => handleCategoryChange(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-line bg-surface-2 px-4 py-2.5 text-xs font-bold text-fg focus:border-primary focus:outline-none"
                >
                  {filteredCategories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-faint">
                  Subcategoria
                </label>
                <select
                  value={subcategoryId}
                  onChange={(e) => setSubcategoryId(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-line bg-surface-2 px-4 py-2.5 text-xs font-bold text-fg focus:border-primary focus:outline-none"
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

          {/* Situação */}
          <label className="flex items-center justify-between gap-3 rounded-xl bg-fg/5 p-4 border border-line">
            <div>
              <span className="block text-xs font-semibold text-fg">
                {type === 'income' ? 'Já recebido' : type === 'transfer' ? 'Já efetivada' : 'Já pago'}
              </span>
              <span className="block text-[11px] text-muted">
                Desmarcado, fica como pendente e só entra no saldo previsto
              </span>
            </div>
            <input
              type="checkbox"
              checked={isPaid}
              onChange={(e) => setIsPaid(e.target.checked)}
              className="h-4 w-4 shrink-0 rounded accent-primary"
            />
          </label>

          {isExistingInstallment && (
            <p className="text-[11px] text-muted">
              Parcela {transactionToEdit?.currentInstallment} de {transactionToEdit?.totalInstallments}. O valor
              informado é o desta parcela.
            </p>
          )}

          {/* Opções de Recorrência e Parcelamento (Apenas Despesa/Receita) */}
          {type !== 'transfer' && (
            <div className="space-y-3 rounded-xl bg-fg/5 p-4 border border-line">
              {/* Toggle Recorrente */}
              <label className="flex items-center justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <Repeat className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  <div>
                    <span className="block text-xs font-semibold text-fg">Lançamento recorrente</span>
                    <span className="block text-[11px] text-muted">
                      Replica o lançamento até a data final (aluguel, assinaturas, salário)
                    </span>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={isRecurring}
                  onChange={(e) => {
                    setIsRecurring(e.target.checked);
                    if (e.target.checked) setIsInstallments(false);
                  }}
                  className="h-4 w-4 shrink-0 rounded accent-primary"
                />
              </label>

              {isRecurring && (
                <div className="pt-3 border-t border-line space-y-2">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="tx-recurrence-frequency" className="block text-[11px] font-semibold uppercase tracking-wider text-faint">
                        Frequência
                      </label>
                      <select
                        id="tx-recurrence-frequency"
                        value={recurrenceFrequency}
                        onChange={(e) => setRecurrenceFrequency(e.target.value as any)}
                        disabled={seriesAlreadyReplicated}
                        className="mt-1 w-full rounded-xl border border-line bg-surface-2 px-3 py-2 text-xs font-bold text-fg focus:border-primary focus:outline-none disabled:opacity-60"
                      >
                        <option value="monthly">Mensal</option>
                        <option value="weekly">Semanal</option>
                        <option value="yearly">Anual</option>
                      </select>
                    </div>

                    <div>
                      <label htmlFor="tx-recurrence-end" className="block text-[11px] font-semibold uppercase tracking-wider text-faint">
                        Repetir até{recurrenceEndRequired ? ' *' : ''}
                      </label>
                      <input
                        id="tx-recurrence-end"
                        type="date"
                        required={recurrenceEndRequired}
                        min={date}
                        value={recurrenceEndDate}
                        onChange={(e) => setRecurrenceEndDate(e.target.value)}
                        disabled={seriesAlreadyReplicated}
                        className={`mt-1 w-full rounded-xl border bg-surface-2 px-3 py-2 text-xs tabular-nums font-bold text-fg focus:outline-none disabled:opacity-60 ${
                          recurrenceEndInvalid ? 'border-expense' : 'border-line focus:border-primary'
                        }`}
                      />
                    </div>
                  </div>

                  {seriesAlreadyReplicated ? (
                    <p className="text-[11px] text-muted">
                      Este lançamento faz parte de uma série já replicada até {formatDate(recurrenceEndDate)}. As
                      alterações valem só para este lançamento.
                    </p>
                  ) : recurrenceEndInvalid ? (
                    <p className="text-[11px] font-semibold text-expense">
                      A data final precisa ser igual ou posterior à data do lançamento.
                    </p>
                  ) : recurrenceDates.length > 0 ? (
                    <p className="text-[11px] text-muted">
                      {recurrenceDates.length === 1
                        ? 'Será criado 1 lançamento — a data final é anterior à próxima repetição.'
                        : `Serão criados ${recurrenceDates.length} lançamentos, de ${formatDate(recurrenceDates[0])} a ${formatDate(
                            recurrenceDates[recurrenceDates.length - 1]
                          )}.`}
                      {recurrenceTruncated && ` Limite de ${MAX_RECURRENCE_OCCURRENCES} repetições por série.`}
                    </p>
                  ) : (
                    <p className="text-[11px] text-muted">Informe até que data o lançamento deve ser replicado.</p>
                  )}
                </div>
              )}

              {/* Toggle Parcelamento */}
              {type === 'expense' && !isRecurring && !isExistingInstallment && (
                <label className="pt-3 border-t border-line flex items-center justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    <Layers className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                    <div>
                      <span className="block text-xs font-semibold text-fg">Compra parcelada</span>
                      <span className="block text-[11px] text-muted">Distribui em 2x a 24x nos meses seguintes</span>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={isInstallments}
                    onChange={(e) => setIsInstallments(e.target.checked)}
                    className="h-4 w-4 shrink-0 rounded accent-primary"
                  />
                </label>
              )}

              {isInstallments && type === 'expense' && !isExistingInstallment && (
                <div className="pt-2 border-t border-line">
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-faint">
                    Número de Parcelas
                  </label>
                  <select
                    value={totalInstallments}
                    onChange={(e) => setTotalInstallments(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-line bg-surface-2 px-3 py-1.5 text-xs tabular-nums font-bold text-fg"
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
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-faint">
                Observações
              </label>
              <textarea
                rows={2}
                placeholder="Detalhes adicionais, número da nota fiscal..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="mt-1 w-full rounded-xl border border-line bg-fg/5 px-4 py-2 text-sm text-fg focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-faint">
                Comprovante / Recibo
              </label>
              <div className="mt-1 flex items-center gap-3">
                <label className="flex cursor-pointer items-center gap-2 rounded-full border border-dashed border-line-strong px-4 py-2 text-xs font-semibold text-fg hover:bg-fg/10 transition">
                  <Upload className="h-4 w-4 text-muted" />
                  <span>{receiptUrl ? 'Alterar foto' : 'Anexar imagem'}</span>
                  <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                </label>
                {receiptUrl && (
                  <div className="flex items-center gap-2">
                    <img src={receiptUrl} alt="Comprovante" className="h-9 w-9 rounded-xl object-cover border border-line-strong" />
                    <button
                      type="button"
                      onClick={() => setReceiptUrl('')}
                      className="text-xs text-expense hover:underline font-bold"
                    >
                      Remover
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="mt-6 flex justify-end gap-3 pt-4 border-t border-line">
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
              {transactionToEdit ? 'Salvar Alterações' : 'Adicionar Transação'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
