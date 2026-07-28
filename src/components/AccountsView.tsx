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
import { Account, AccountType, CurrencyCode } from '../types';
import { formatCurrency } from '../utils/formatters';

interface AccountsViewProps {
  accounts: Account[];
  onOpenAccountModal: (acc?: Account) => void;
  onOpenTransferModal: () => void;
  onDeleteAccount: (id: string) => void;
}

export const AccountsView: React.FC<AccountsViewProps> = ({
  accounts,
  onOpenAccountModal,
  onOpenTransferModal,
  onDeleteAccount,
}) => {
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
          <h1 className="text-3xl sm:text-4xl font-black uppercase tracking-tight text-white">
            Contas & <span className="text-white/40">Cartões Multi-Moeda</span>
          </h1>
          <p className="text-xs text-white/50">
            Gerencie saldos em BRL, USD, EUR e outras moedas estrangeiras.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={onOpenTransferModal}
            className="flex items-center gap-2 rounded-full bg-white/5 border border-white/15 px-5 py-2.5 text-[11px] font-black uppercase tracking-wider text-white hover:bg-white/10 transition"
          >
            <ArrowRightLeft className="h-4 w-4 text-indigo-300" />
            <span>Transferir / Pagar Fatura</span>
          </button>

          <button
            onClick={() => onOpenAccountModal()}
            className="flex items-center gap-2 rounded-full bg-white px-6 py-2.5 text-[11px] font-black uppercase tracking-widest text-black hover:bg-slate-200 transition shadow-md"
          >
            <Plus className="h-4 w-4 stroke-[3]" />
            <span>Nova Conta / Cartão</span>
          </button>
        </div>
      </div>

      {/* Patrimônio & Balance Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-white/10 bg-[#121212] p-6 shadow-md">
          <span className="text-[11px] font-black uppercase tracking-[0.25em] text-white/40">Patrimônio Consolidado</span>
          <p className="mt-3 text-3xl font-mono font-bold text-white">
            {formatCurrency(totalNetWorth)}
          </p>
          <p className="mt-1 text-[10px] font-black uppercase tracking-wider text-white/30">Saldos (-) Faturas em BRL</p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#121212] p-6 shadow-md">
          <span className="text-[11px] font-black uppercase tracking-[0.25em] text-white/40">Contas & Dinheiro</span>
          <p className="mt-3 text-3xl font-mono font-bold text-[#4ADE80]">
            {formatCurrency(totalChecking)}
          </p>
          <p className="mt-1 text-[10px] font-black uppercase tracking-wider text-white/30">Disponível em caixa/banco</p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#121212] p-6 shadow-md">
          <span className="text-[11px] font-black uppercase tracking-[0.25em] text-white/40">Investimentos & Poupança</span>
          <p className="mt-3 text-3xl font-mono font-bold text-indigo-300">
            {formatCurrency(totalInvestments)}
          </p>
          <p className="mt-1 text-[10px] font-black uppercase tracking-wider text-white/30">Caixinhas e liquidez</p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#121212] p-6 shadow-md">
          <span className="text-[11px] font-black uppercase tracking-[0.25em] text-white/40">Faturas de Cartão</span>
          <p className="mt-3 text-3xl font-mono font-bold text-[#F87171]">
            {formatCurrency(totalCreditCardInvoices)}
          </p>
          <p className="mt-1 text-[10px] font-black uppercase tracking-wider text-white/30">Total acumulado em aberto</p>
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
              className="rounded-3xl border border-white/10 bg-[#121212] p-6 shadow-md space-y-4"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3.5">
                  <div
                    className="flex h-12 w-12 items-center justify-center rounded-2xl text-white shadow-sm font-bold"
                    style={{ backgroundColor: acc.color }}
                  >
                    {getAccountIcon(acc.type)}
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg font-black text-white">
                        {acc.name}
                      </h3>
                      <span className="rounded-full bg-white/10 px-2 py-0.5 text-[9px] font-black uppercase tracking-wider text-white/70 border border-white/10">
                        {curr}
                      </span>
                    </div>
                    <span className="text-xs font-black uppercase tracking-wider text-white/40">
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
                    onClick={() => onOpenAccountModal(acc)}
                    className="rounded-full p-2 text-white/40 hover:bg-white/10 hover:text-white"
                    title="Editar"
                  >
                    <Edit2 className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => onDeleteAccount(acc.id)}
                    className="rounded-full p-2 text-white/40 hover:bg-rose-500/20 hover:text-[#F87171]"
                    title="Excluir"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Balance or Credit Card Info */}
              {!isCredit ? (
                <div className="rounded-2xl bg-white/5 border border-white/5 p-4">
                  <span className="text-[10px] font-black uppercase tracking-widest text-white/40">Saldo Atual ({curr})</span>
                  <p className="text-3xl font-mono font-bold text-white mt-1">
                    {formatCurrency(acc.balance, curr)}
                  </p>
                </div>
              ) : (
                <div className="space-y-3 rounded-2xl bg-white/5 border border-white/5 p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-black uppercase tracking-widest text-white/40">Fatura Atual</span>
                      <p className="text-3xl font-mono font-bold text-[#F87171] mt-1">
                        {formatCurrency(invoiceAmount, curr)}
                      </p>
                    </div>

                    <div className="text-right">
                      <span className="text-[10px] font-black uppercase tracking-widest text-white/40">Limite Disponível</span>
                      <p className="text-lg font-mono font-bold text-[#4ADE80] mt-1">
                        {formatCurrency(availableLimit, curr)}
                      </p>
                    </div>
                  </div>

                  {/* Limit bar */}
                  <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-[#F87171] transition-all duration-500"
                      style={{ width: `${Math.min(100, Math.round((invoiceAmount / limit) * 100))}%` }}
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between text-[10px] font-mono text-white/40 pt-1">
                    <span>Fechamento: dia {acc.closingDay || 22}</span>
                    <span>Vencimento: dia {acc.dueDay || 5}</span>
                    <span>Limite Total: {formatCurrency(limit, curr)}</span>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

