import React, { useEffect, useState } from 'react';
import { X, Upload, FileUp } from 'lucide-react';
import { Account, Category, Transaction } from '../types';
import { formatCurrency, formatDate } from '../utils/formatters';
import { todayISO } from '../utils/balances';
import { decodeFileBytes, guessCategory, ImportedRow, isDuplicate, parseStatement } from '../utils/importParser';

interface ImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImport: (items: Omit<Transaction, 'id'>[]) => void;
  categories: Category[];
  accounts: Account[];
  transactions: Transaction[];
}

interface DraftRow extends ImportedRow {
  selected: boolean;
  duplicate: boolean;
  categoryId: string;
  subcategoryId?: string;
}

export const ImportModal: React.FC<ImportModalProps> = ({
  isOpen,
  onClose,
  onImport,
  categories,
  accounts,
  transactions,
}) => {
  const [accountId, setAccountId] = useState('');
  const [fileName, setFileName] = useState('');
  const [rawRows, setRawRows] = useState<ImportedRow[]>([]);
  const [invertSigns, setInvertSigns] = useState(false);
  const [rows, setRows] = useState<DraftRow[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setAccountId(accounts[0]?.id || '');
    setFileName('');
    setRawRows([]);
    setRows([]);
    setInvertSigns(false);
    setError(null);
  }, [isOpen]);

  // Rebuild the preview whenever the file, the account or the sign convention changes
  useEffect(() => {
    setRows(
      rawRows.map((raw) => {
        const row = { ...raw, amount: invertSigns ? -raw.amount : raw.amount };
        const duplicate = isDuplicate(row, accountId, transactions);
        const guess = guessCategory(row.description, row.amount < 0 ? 'expense' : 'income', categories, transactions);
        return { ...row, ...guess, duplicate, selected: !duplicate };
      })
    );
  }, [rawRows, invertSigns, accountId]);

  if (!isOpen) return null;

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const parsed = parseStatement(decodeFileBytes(await file.arrayBuffer()), file.name);
    setFileName(file.name);
    if (parsed.length === 0) {
      setRawRows([]);
      setError('Não encontrei lançamentos neste arquivo. Use um extrato em OFX ou CSV com colunas de data e valor.');
      return;
    }
    setError(null);
    // Card statements in CSV usually list purchases as positive numbers
    const isCard = accounts.find((a) => a.id === accountId)?.type === 'credit_card';
    const positives = parsed.filter((r) => r.amount > 0).length;
    setInvertSigns(isCard && positives > parsed.length / 2);
    setRawRows(parsed);
  };

  const updateRow = (index: number, patch: Partial<DraftRow>) => {
    setRows((current) => current.map((row, i) => (i === index ? { ...row, ...patch } : row)));
  };

  const selected = rows.filter((r) => r.selected);
  const allSelected = rows.length > 0 && selected.length === rows.length;
  const duplicates = rows.filter((r) => r.duplicate).length;

  const handleImport = () => {
    const today = todayISO();
    onImport(
      selected.map((row) => ({
        description: row.description,
        amount: Math.abs(row.amount),
        type: row.amount < 0 ? 'expense' : 'income',
        date: row.date,
        categoryId: row.categoryId,
        subcategoryId: row.subcategoryId,
        accountId,
        isRecurring: false,
        isPaid: row.date <= today,
      }))
    );
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="flex w-full max-w-3xl flex-col rounded-2xl bg-surface shadow-xl border border-line text-fg max-h-[90vh]">
        <div className="flex items-center justify-between border-b border-line p-6 pb-4">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-fg">Importar extrato</h2>
            <p className="mt-1 text-xs text-muted">Arquivos OFX ou CSV exportados do banco ou do cartão.</p>
          </div>
          <button onClick={onClose} title="Fechar" className="rounded-full p-2 text-faint hover:bg-fg/10 hover:text-fg">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4 overflow-y-auto p-6">
          {accounts.length === 0 ? (
            <p className="text-xs text-muted">Cadastre uma conta antes de importar um extrato.</p>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="import-account" className="block text-[11px] font-semibold uppercase tracking-wider text-faint">
                  Conta / cartão do extrato
                </label>
                <select
                  id="import-account"
                  value={accountId}
                  onChange={(e) => setAccountId(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-line bg-surface-2 px-4 py-2.5 text-xs font-bold text-fg focus:border-primary focus:outline-none"
                >
                  {accounts.map((acc) => (
                    <option key={acc.id} value={acc.id}>
                      {acc.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <span className="block text-[11px] font-semibold uppercase tracking-wider text-faint">Arquivo</span>
                <label className="mt-1 flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-line-strong px-4 py-2.5 text-xs font-semibold text-fg hover:bg-fg/5 transition">
                  <Upload className="h-4 w-4 shrink-0 text-muted" />
                  <span className="truncate">{fileName || 'Escolher arquivo .ofx ou .csv'}</span>
                  <input type="file" accept=".ofx,.qfx,.csv,.txt" onChange={handleFile} className="hidden" />
                </label>
              </div>
            </div>
          )}

          {error && <p className="text-xs font-semibold text-expense">{error}</p>}

          {rows.length > 0 && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-muted">
                <span>
                  {rows.length} lançamentos encontrados
                  {duplicates > 0 && ` · ${duplicates} já existem na conta e vieram desmarcados`}
                </span>
                <label className="flex items-center gap-2 font-semibold text-fg">
                  <input
                    type="checkbox"
                    checked={invertSigns}
                    onChange={(e) => setInvertSigns(e.target.checked)}
                    className="h-4 w-4 rounded accent-primary"
                  />
                  <span>Valores positivos são despesas</span>
                </label>
              </div>

              <div className="overflow-x-auto rounded-xl border border-line">
                <table className="w-full text-left text-xs">
                  <thead className="bg-fg/5 text-faint uppercase font-semibold text-[11px] tracking-wider">
                    <tr>
                      <th className="py-3 px-3">
                        <input
                          type="checkbox"
                          checked={allSelected}
                          onChange={(e) => setRows((cur) => cur.map((r) => ({ ...r, selected: e.target.checked })))}
                          aria-label="Selecionar todos"
                          className="h-4 w-4 rounded accent-primary"
                        />
                      </th>
                      <th className="py-3 px-3">Data</th>
                      <th className="py-3 px-3">Descrição</th>
                      <th className="py-3 px-3">Categoria</th>
                      <th className="py-3 px-3 text-right">Valor</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {rows.map((row, index) => {
                      const type = row.amount < 0 ? 'expense' : 'income';
                      return (
                        <tr key={index} className={row.selected ? '' : 'opacity-50'}>
                          <td className="py-2 px-3">
                            <input
                              type="checkbox"
                              checked={row.selected}
                              onChange={(e) => updateRow(index, { selected: e.target.checked })}
                              aria-label={`Importar ${row.description}`}
                              className="h-4 w-4 rounded accent-primary"
                            />
                          </td>
                          <td className="py-2 px-3 tabular-nums text-muted whitespace-nowrap">{formatDate(row.date)}</td>
                          <td className="py-2 px-3 font-semibold text-fg">
                            {row.description}
                            {row.duplicate && (
                              <span className="ml-2 rounded-full bg-warning/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-warning">
                                Já existe
                              </span>
                            )}
                          </td>
                          <td className="py-2 px-3">
                            <select
                              value={row.categoryId}
                              onChange={(e) => updateRow(index, { categoryId: e.target.value, subcategoryId: undefined })}
                              aria-label={`Categoria de ${row.description}`}
                              className="w-full min-w-32 rounded-lg border border-line bg-surface-2 px-2 py-1.5 text-xs font-semibold text-fg focus:border-primary focus:outline-none"
                            >
                              {categories
                                .filter((c) => c.type === type)
                                .map((c) => (
                                  <option key={c.id} value={c.id}>
                                    {c.name}
                                  </option>
                                ))}
                            </select>
                          </td>
                          <td
                            className={`py-2 px-3 text-right tabular-nums font-bold whitespace-nowrap ${
                              type === 'income' ? 'text-income' : 'text-fg'
                            }`}
                          >
                            {type === 'income' ? '+' : '-'} {formatCurrency(Math.abs(row.amount))}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>

        <div className="flex justify-end gap-3 border-t border-line p-6 pt-4">
          <button
            onClick={onClose}
            className="rounded-full px-5 py-2.5 text-xs font-semibold text-muted hover:bg-fg/10 hover:text-fg"
          >
            Cancelar
          </button>
          <button
            onClick={handleImport}
            disabled={selected.length === 0 || !accountId}
            className="flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-xs font-semibold text-on-primary hover:bg-primary-hover transition disabled:opacity-50"
          >
            <FileUp className="h-4 w-4" />
            <span>Importar {selected.length > 0 ? selected.length : ''} lançamentos</span>
          </button>
        </div>
      </div>
    </div>
  );
};
