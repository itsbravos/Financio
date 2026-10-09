import React, { useState } from 'react';
import { X, Download, Upload, FileSpreadsheet, DatabaseBackup } from 'lucide-react';
import { BackupData, buildBackup, downloadFile, parseBackup, transactionsToCsv } from '../utils/exporters';
import { todayISO } from '../utils/balances';

interface DataModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRestore: (backup: BackupData) => void;
  data: Omit<BackupData, 'app' | 'version' | 'exportedAt'>;
}

export const DataModal: React.FC<DataModalProps> = ({ isOpen, onClose, onRestore, data }) => {
  const [pendingBackup, setPendingBackup] = useState<BackupData | null>(null);
  const [message, setMessage] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);

  if (!isOpen) return null;

  const close = () => {
    setPendingBackup(null);
    setMessage(null);
    onClose();
  };

  const handleExportCsv = () => {
    const sorted = [...data.transactions].sort((a, b) => b.date.localeCompare(a.date));
    downloadFile(
      `financio-lancamentos-${todayISO()}.csv`,
      transactionsToCsv(sorted, data.categories, data.accounts),
      'text/csv;charset=utf-8'
    );
  };

  const handleExportBackup = () => {
    downloadFile(`financio-backup-${todayISO()}.json`, buildBackup(data), 'application/json');
  };

  const handleBackupFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const backup = parseBackup(await file.text());
    if (!backup) {
      setPendingBackup(null);
      setMessage({ kind: 'error', text: 'Este arquivo não é um backup válido do Financio.' });
      return;
    }
    setMessage(null);
    setPendingBackup(backup);
  };

  const confirmRestore = () => {
    if (!pendingBackup) return;
    onRestore(pendingBackup);
    setPendingBackup(null);
    setMessage({ kind: 'ok', text: 'Backup restaurado.' });
  };

  const rowClass =
    'flex w-full items-center gap-3 rounded-xl border border-line bg-fg/5 px-4 py-3 text-left hover:border-primary hover:bg-primary/10 transition';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl bg-surface p-6 shadow-xl border border-line text-fg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-line pb-4">
          <h2 className="text-xl font-bold tracking-tight text-fg">Dados e backup</h2>
          <button onClick={close} title="Fechar" className="rounded-full p-2 text-faint hover:bg-fg/10 hover:text-fg">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 space-y-2">
          <button onClick={handleExportCsv} className={rowClass}>
            <FileSpreadsheet className="h-5 w-5 shrink-0 text-primary" />
            <span>
              <span className="block text-sm font-semibold text-fg">Exportar lançamentos (CSV)</span>
              <span className="block text-[11px] text-muted">
                {data.transactions.length} lançamentos, pronto para abrir no Excel
              </span>
            </span>
          </button>

          <button onClick={handleExportBackup} className={rowClass}>
            <Download className="h-5 w-5 shrink-0 text-primary" />
            <span>
              <span className="block text-sm font-semibold text-fg">Baixar backup completo (JSON)</span>
              <span className="block text-[11px] text-muted">
                Contas, categorias, lançamentos, orçamentos, metas e lembretes
              </span>
            </span>
          </button>

          <label className={`${rowClass} cursor-pointer`}>
            <Upload className="h-5 w-5 shrink-0 text-primary" />
            <span>
              <span className="block text-sm font-semibold text-fg">Restaurar backup</span>
              <span className="block text-[11px] text-muted">Escolha um arquivo .json baixado aqui</span>
            </span>
            <input type="file" accept="application/json,.json" onChange={handleBackupFile} className="hidden" />
          </label>
        </div>

        {pendingBackup && (
          <div className="mt-4 rounded-xl border border-warning/40 bg-warning/10 p-4 space-y-3">
            <div className="flex items-start gap-2.5">
              <DatabaseBackup className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
              <div className="text-xs text-fg">
                <p className="font-semibold">
                  Backup de {new Date(pendingBackup.exportedAt).toLocaleDateString('pt-BR')}
                </p>
                <p className="mt-1 text-muted">
                  {pendingBackup.transactions.length} lançamentos, {pendingBackup.accounts.length} contas,{' '}
                  {pendingBackup.categories.length} categorias, {pendingBackup.budgets.length} orçamentos,{' '}
                  {pendingBackup.goals.length} metas e {pendingBackup.reminders.length} lembretes.
                </p>
                <p className="mt-1 text-muted">
                  Os itens do arquivo substituem os de mesmo código, inclusive o saldo das contas. O que não está no
                  arquivo é mantido.
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setPendingBackup(null)}
                className="rounded-full px-4 py-2 text-xs font-semibold text-muted hover:bg-fg/10 hover:text-fg"
              >
                Cancelar
              </button>
              <button
                onClick={confirmRestore}
                className="rounded-full bg-primary px-5 py-2 text-xs font-semibold text-on-primary hover:bg-primary-hover transition"
              >
                Restaurar
              </button>
            </div>
          </div>
        )}

        {message && (
          <p className={`mt-4 text-xs font-semibold ${message.kind === 'ok' ? 'text-income' : 'text-expense'}`}>
            {message.text}
          </p>
        )}
      </div>
    </div>
  );
};
