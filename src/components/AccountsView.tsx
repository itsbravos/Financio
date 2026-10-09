import React, { useState } from 'react';
import {
  Wallet,
  CreditCard,
  Building2,
  Banknote,
  Plus,
  ArrowRightLeft,
  Edit2,
  Trash2,
  CheckCircle2,
  Globe2,
} from 'lucide-react';
import { Account, AccountType, CurrencyCode, Transaction } from '../types';
import { formatCurrency } from '../utils/formatters';
import { getCurrentBalances } from '../utils/balances';

interface AccountsViewProps {
  accounts: Account[];
  transactions: Transaction[];
  onOpenInvoices: (card: Account) => void;
  onOpenAccountModal: (acc?: Account) => void;
  onOpenTransferModal: () => void;
  onDeleteAccount: (id: string) => void;
}

export const AccountsView: React.FC<AccountsViewProps> = ({
  accounts: storedAccounts,
  transactions,
  onOpenInvoices,
  onOpenAccountModal,
  onOpenTransferModal,
  onDeleteAccount,
}) => {
  // Stored balances include pending/future entries (forecast); the cards below show the current one
  const currentBalances = getCurrentBalances(storedAccounts, transactions);
  const forecastById = new Map(storedAccounts.map((a) => [a.id, a.balance]));
  const accounts = storedAccounts.map((a) => ({ ...a, balance: currentBalances.get(a.id) ?? a.balance }));

  // Consolidated Net Worth calculation
  const totalNetWorth = accounts.reduce((acc, a) => {
    if (a.type === 'credit_card') return acc - Math.abs(a.balance);
    return acc + a.balance;
  }, 0);

  const totalChecking = accounts
    .filter((a) => a.type === 'checking' || a.type === 'cash')
    .reduce((acc, a) => acc + a.balance, 0);

  const totalInvestments = accounts
    .filter((a) => a.type === 'savings')
    .reduce((acc, a) => acc + a.balance, 0);

  const totalCreditCardInvoices = accounts
    .filter((a) => a.type === 'credit_card')
    .reduce((acc, a) => acc + Math.abs(a.balance), 0);

  const getAccountIcon = (type: AccountType) => {
    switch (type) {
      case 'checking':
        return <Building2 className="h-5 w-5" />;
      case 'credit_card':
        return <CreditCard className="h-5 w-5" />;
      case 'savings':
        return <Wallet className="h-5 w-5" />;
      case 'cash':
        return <Banknote className="h-5 w-5" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-fg">
            Contas & <span className="text-faint">Cartões Multi-Moeda</span>
          </h1>
          <p className="text-xs text-muted">
            Gerencie saldos em BRL, USD, EUR e outras moedas estrangeiras.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={onOpenTransferModal}
            className="flex items-center gap-2 rounded-full bg-fg/5 border border-line-strong px-5 py-2.5 text-xs font-semibold text-fg hover:bg-fg/10 transition"
          >
            <ArrowRightLeft className="h-4 w-4 text-primary" />
            <span>Transferir / Pagar Fatura</span>
          </button>

          <button
            onClick={() => onOpenAccountModal()}
            className="flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-xs font-semibold text-on-primary hover:bg-primary-hover transition shadow-sm"
          >
            <Plus className="h-4 w-4 stroke-[3]" />
            <span>Nova Conta / Cartão</span>
          </button>
        </div>
      </div>

      {/* Patrimônio & Balance Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-line bg-surface p-6 shadow-sm">
          <span className="text-xs font-semibold text-faint">Patrimônio Consolidado</span>
          <p className="mt-3 text-3xl tabular-nums font-bold text-fg">
            {formatCurrency(totalNetWorth)}
          </p>
          <p className="mt-1 text-[11px] font-semibold uppercase tracking-wider text-faint">Saldos (-) Faturas em BRL</p>
        </div>

        <div className="rounded-xl border border-line bg-surface p-6 shadow-sm">
          <span className="text-xs font-semibold text-faint">Contas & Dinheiro</span>
          <p className="mt-3 text-3xl tabular-nums font-bold text-income">
            {formatCurrency(totalChecking)}
          </p>
          <p className="mt-1 text-[11px] font-semibold uppercase tracking-wider text-faint">Disponível em caixa/banco</p>
        </div>

        <div className="rounded-xl border border-line bg-surface p-6 shadow-sm">
          <span className="text-xs font-semibold text-faint">Investimentos & Poupança</span>
          <p className="mt-3 text-3xl tabular-nums font-bold text-primary">
            {formatCurrency(totalInvestments)}
          </p>
          <p className="mt-1 text-[11px] font-semibold uppercase tracking-wider text-faint">Caixinhas e liquidez</p>
        </div>

        <div className="rounded-xl border border-line bg-surface p-6 shadow-sm">
          <span className="text-xs font-semibold text-faint">Faturas de Cartão</span>
          <p className="mt-3 text-3xl tabular-nums font-bold text-expense">
            {formatCurrency(totalCreditCardInvoices)}
          </p>
          <p className="mt-1 text-[11px] font-semibold uppercase tracking-wider text-faint">Total acumulado em aberto</p>
        </div>
      </div>

      {/* Account Cards Grid */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {accounts.map((acc) => {
          const isCredit = acc.type === 'credit_card';
          const invoiceAmount = Math.abs(acc.balance);
          const limit = acc.creditLimit || 5000;
          const availableLimit = limit - invoiceAmount;
          const curr = acc.currency || 'BRL';

          return (
            <div
              key={acc.id}
              className="rounded-2xl border border-line bg-surface p-6 shadow-sm space-y-4"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3.5">
                  <div
                    className="flex h-12 w-12 items-center justify-center rounded-xl text-white shadow-sm font-bold"
                    style={{ backgroundColor: acc.color }}
                  >
                    {getAccountIcon(acc.type)}
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg font-semibold text-fg">
                        {acc.name}
                      </h3>
                      <span className="rounded-full bg-fg/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-fg/80 border border-line">
                        {curr}
                      </span>
                    </div>
                    <span className="text-xs font-semibold text-faint">
                      {acc.type === 'checking'
                        ? 'Conta Corrente'
                        : acc.type === 'credit_card'
                        ? 'Cartão de Crédito'
                        : acc.type === 'savings'
                        ? 'Investimento / Poupança'
                        : 'Carteira (Dinheiro)'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => onOpenAccountModal(storedAccounts.find((a) => a.id === acc.id))}
                    className="rounded-full p-2 text-faint hover:bg-fg/10 hover:text-fg"
                    title="Editar"
                  >
                    <Edit2 className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => onDeleteAccount(acc.id)}
                    className="rounded-full p-2 text-faint hover:bg-rose-500/20 hover:text-expense"
                    title="Excluir"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Balance or Credit Card Info */}
              {!isCredit ? (
                <div className="rounded-xl bg-fg/5 border border-line p-4">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-faint">Saldo Atual ({curr})</span>
                  <p className="text-3xl tabular-nums font-bold text-fg mt-1">
                    {formatCurrency(acc.balance, curr)}
                  </p>
                  {Math.abs((forecastById.get(acc.id) ?? acc.balance) - acc.balance) >= 0.005 && (
                    <p className="mt-1 text-xs tabular-nums text-muted">
                      Previsto com pendentes:{' '}
                      <strong className="text-fg">{formatCurrency(forecastById.get(acc.id) ?? acc.balance, curr)}</strong>
                    </p>
                  )}
                </div>
              ) : (
                <div className="space-y-3 rounded-xl bg-fg/5 border border-line p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-faint">Em aberto até hoje</span>
                      <p className="text-3xl tabular-nums font-bold text-expense mt-1">
                        {formatCurrency(invoiceAmount, curr)}
                      </p>
                    </div>

                    <div className="text-right">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-faint">Limite Disponível</span>
                      <p className="text-lg tabular-nums font-bold text-income mt-1">
                        {formatCurrency(availableLimit, curr)}
                      </p>
                    </div>
                  </div>

                  {/* Limit bar */}
                  <div className="h-2 w-full overflow-hidden rounded-full bg-fg/10">
                    <div
                      className="h-full rounded-full bg-expense transition-all duration-500"
                      style={{ width: `${Math.min(100, Math.round((invoiceAmount / limit) * 100))}%` }}
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between text-[11px] tabular-nums text-faint pt-1">
                    <span>Fechamento: dia {acc.closingDay || 22}</span>
                    <span>Vencimento: dia {acc.dueDay || 5}</span>
                    <span>Limite Total: {formatCurrency(limit, curr)}</span>
                  </div>

                  {Math.abs((forecastById.get(acc.id) ?? acc.balance) - acc.balance) >= 0.005 && (
                    <p className="text-xs tabular-nums text-muted">
                      Com parcelas e lançamentos futuros:{' '}
                      <strong className="text-fg">
                        {formatCurrency(Math.abs(forecastById.get(acc.id) ?? acc.balance), curr)}
                      </strong>
                    </p>
                  )}

                  <button
                    onClick={() => onOpenInvoices(acc)}
                    className="w-full rounded-full border border-line-strong bg-surface px-4 py-2 text-xs font-semibold text-fg hover:bg-fg/10 transition"
                  >
                    Ver faturas e pagar
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

