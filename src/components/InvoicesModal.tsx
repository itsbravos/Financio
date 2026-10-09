import React, { useEffect, useState } from 'react';
import { X, ChevronDown } from 'lucide-react';
import { Account, Transaction } from '../types';
import { formatCurrency, formatDate, getMonthName } from '../utils/formatters';
import { buildInvoices, Invoice, InvoiceStatus } from '../utils/invoices';

interface InvoicesModalProps {
  card: Account | null;
  onClose: () => void;
  accounts: Account[];
  transactions: Transaction[];
  onPay: (cardId: string, invoiceKey: string, amount: number, fromAccountId: string) => void;
}

const STATUS: Record<InvoiceStatus, { label: string; className: string }> = {
  paid: { label: 'Paga', className: 'bg-income/15 text-income' },
  closed: { label: 'Fechada', className: 'bg-expense/15 text-expense' },
  open: { label: 'Aberta', className: 'bg-primary/15 text-primary' },
  future: { label: 'Futura', className: 'bg-fg/10 text-muted' },
};

export const InvoicesModal: React.FC<InvoicesModalProps> = ({ card, onClose, accounts, transactions, onPay }) => {
  const payingAccounts = accounts.filter((a) => a.type !== 'credit_card');
  const [fromAccountId, setFromAccountId] = useState('');
  const [expandedKey, setExpandedKey] = useState<string | null>(null);

  useEffect(() => {
    setExpandedKey(null);
    setFromAccountId(accounts.find((a) => a.type !== 'credit_card')?.id || '');
  }, [card?.id]);

  if (!card) return null;

  const curr = card.currency || 'BRL';
  // Hide empty invoices that have nothing to show or pay
  const invoices = buildInvoices(card, transactions).filter((inv) => inv.items.length > 0 || inv.status === 'open');
  const openTotal = invoices.reduce((acc, inv) => acc + inv.remaining, 0);

  const canPay = (inv: Invoice) => inv.remaining > 0 && !!fromAccountId;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-xl rounded-2xl bg-surface p-6 shadow-xl border border-line text-fg max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between border-b border-line pb-4">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-fg">Faturas — {card.name}</h2>
            <p className="mt-1 text-xs text-muted">
              Em aberto no total:{' '}
              <strong className="tabular-nums text-fg">{formatCurrency(openTotal, curr)}</strong>
            </p>
          </div>
          <button onClick={onClose} title="Fechar" className="rounded-full p-2 text-faint hover:bg-fg/10 hover:text-fg">
            <X className="h-5 w-5" />
          </button>
        </div>

        {payingAccounts.length > 0 && (
          <div className="mt-4">
            <label htmlFor="invoice-pay-account" className="block text-[11px] font-semibold uppercase tracking-wider text-faint">
              Pagar com
            </label>
            <select
              id="invoice-pay-account"
              value={fromAccountId}
              onChange={(e) => setFromAccountId(e.target.value)}
              className="mt-1 w-full rounded-xl border border-line bg-surface-2 px-4 py-2.5 text-xs font-bold text-fg focus:border-primary focus:outline-none"
            >
              {payingAccounts.map((acc) => (
                <option key={acc.id} value={acc.id}>
                  {acc.name}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="mt-4 space-y-3">
          {invoices.map((inv) => {
            const status = STATUS[inv.status];
            const expanded = expandedKey === inv.key;
            return (
              <div key={inv.key} className="rounded-xl border border-line bg-fg/5">
                <div className="flex flex-wrap items-center justify-between gap-3 p-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-fg capitalize">
                        {getMonthName(inv.dueDate.slice(0, 7))}
                      </span>
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${status.className}`}>
                        {status.label}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] tabular-nums text-faint">
                      Fecha em {formatDate(inv.closingDate)} · Vence em {formatDate(inv.dueDate)}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-lg tabular-nums font-bold text-fg">{formatCurrency(inv.total, curr)}</p>
                    {inv.paid > 0 && inv.remaining > 0 && (
                      <p className="text-[11px] tabular-nums text-muted">
                        Pago {formatCurrency(inv.paid, curr)} · falta {formatCurrency(inv.remaining, curr)}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 border-t border-line px-4 py-2.5">
                  <button
                    onClick={() => setExpandedKey(expanded ? null : inv.key)}
                    disabled={inv.items.length === 0}
                    className="flex items-center gap-1 text-xs font-semibold text-muted hover:text-fg disabled:opacity-50"
                  >
                    <ChevronDown className={`h-3.5 w-3.5 transition ${expanded ? 'rotate-180' : ''}`} />
                    <span>
                      {inv.items.length} {inv.items.length === 1 ? 'lançamento' : 'lançamentos'}
                    </span>
                  </button>

                  {inv.remaining > 0 && (
                    <button
                      onClick={() => onPay(card.id, inv.key, inv.remaining, fromAccountId)}
                      disabled={!canPay(inv)}
                      className="rounded-full bg-primary px-4 py-1.5 text-xs font-semibold text-on-primary hover:bg-primary-hover transition disabled:opacity-50"
                    >
                      Pagar {formatCurrency(inv.remaining, curr)}
                    </button>
                  )}
                </div>

                {expanded && (
                  <ul className="divide-y divide-line border-t border-line px-4">
                    {inv.items.map((tx) => (
                      <li key={tx.id} className="flex items-center justify-between gap-3 py-2 text-xs">
                        <span className="min-w-0">
                          <span className="tabular-nums text-faint">{formatDate(tx.date)}</span>{' '}
                          <span className="font-semibold text-fg">{tx.description}</span>
                        </span>
                        <span className={`shrink-0 tabular-nums font-bold ${tx.type === 'income' ? 'text-income' : 'text-fg'}`}>
                          {tx.type === 'income' ? '+' : ''}
                          {formatCurrency(tx.amount, curr)}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </div>

        {payingAccounts.length === 0 && (
          <p className="mt-4 text-xs text-muted">Cadastre uma conta corrente ou carteira para poder pagar a fatura.</p>
        )}
      </div>
    </div>
  );
};
