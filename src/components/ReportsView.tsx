import React, { useState } from 'react';
import {
  Download,
  Printer,
  BarChart2,
  TrendingUp,
  TrendingDown,
  Calendar,
  Filter,
  FileText,
  CreditCard,
  Tag,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Transaction, Category, Account, CurrencyCode } from '../types';
import { formatCurrency, formatDate, getMonthName } from '../utils/formatters';

interface ReportsViewProps {
  transactions: Transaction[];
  categories: Category[];
  accounts: Account[];
  currentMonth: string;
}

export const ReportsView: React.FC<ReportsViewProps> = ({
  transactions,
  categories,
  accounts,
  currentMonth,
}) => {
  // Filters State
  const [startDate, setStartDate] = useState(`${currentMonth}-01`);
  const [endDate, setEndDate] = useState(`${currentMonth}-31`);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedAccount, setSelectedAccount] = useState<string>('all');
  const [selectedType, setSelectedType] = useState<'all' | 'income' | 'expense'>('all');

  // Filter transactions based on date range, category, account, and type
  const filteredTransactions = transactions.filter((t) => {
    if (t.date < startDate || t.date > endDate) return false;
    if (selectedCategory !== 'all' && t.categoryId !== selectedCategory) return false;
    if (selectedAccount !== 'all' && t.accountId !== selectedAccount) return false;
    if (selectedType !== 'all' && t.type !== selectedType) return false;
    return true;
  });

  const totalIncome = filteredTransactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpense = filteredTransactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const balance = totalIncome - totalExpense;

  // Compute 6-month historical trend
  const getPastMonths = (count = 6) => {
    const list: string[] = [];
    const [currY, currM] = currentMonth.split('-').map(Number);
    for (let i = count - 1; i >= 0; i--) {
      const d = new Date(currY, currM - 1 - i, 1);
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      list.push(`${y}-${m}`);
    }
    return list;
  };

  const pastMonths = getPastMonths(6);

  const monthComparisonData = pastMonths.map((m) => {
    const mTxs = transactions.filter((t) => t.date.startsWith(m));
    const income = mTxs.filter((t) => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
    const expense = mTxs.filter((t) => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0);

    return {
      month: m.split('-')[1] + '/' + m.split('-')[0].slice(2),
      Receita: income,
      Despesa: expense,
    };
  });

  // Category Breakdown for filtered data
  const categoryExpensesMap = new Map<string, number>();
  filteredTransactions
    .filter((t) => t.type === 'expense')
    .forEach((t) => {
      const current = categoryExpensesMap.get(t.categoryId) || 0;
      categoryExpensesMap.set(t.categoryId, current + t.amount);
    });

  const categoryBarData = Array.from(categoryExpensesMap.entries())
    .map(([catId, amount]) => {
      const cat = categories.find((c) => c.id === catId);
      return {
        category: cat?.name || 'Outros',
        Gasto: amount,
      };
    })
    .sort((a, b) => b.Gasto - a.Gasto);

  // CSV Export handler
  const handleExportCSV = () => {
    const headers = [
      'ID',
      'Data',
      'Tipo',
      'Descricao',
      'Valor',
      'Moeda',
      'Categoria',
      'Conta',
      'Notas',
    ];
    const rows = filteredTransactions.map((tx) => {
      const cat = categories.find((c) => c.id === tx.categoryId)?.name || '';
      const acc = accounts.find((a) => a.id === tx.accountId)?.name || '';
      return [
        tx.id,
        tx.date,
        tx.type,
        `"${tx.description.replace(/"/g, '""')}"`,
        tx.amount,
        tx.currency || 'BRL',
        `"${cat}"`,
        `"${acc}"`,
        `"${(tx.notes || '').replace(/"/g, '""')}"`,
      ].join(',');
    });

    const csvContent =
      'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `relatorio_financeiro_${startDate}_a_${endDate}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // PDF Export handler using jsPDF + autoTable
  const handleExportPDF = () => {
    const doc = new jsPDF();

    // Title & Header
    doc.setFillColor(18, 18, 18);
    doc.rect(0, 0, 210, 35, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.text('FINANCAS PESSOAL - RELATÓRIO', 14, 20);

    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.text(`Período: ${formatDate(startDate)} até ${formatDate(endDate)}`, 14, 28);
    doc.text(`Gerado em: ${new Date().toLocaleDateString('pt-BR')}`, 150, 28);

    // Summary Section
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text('Resumo Financeiro do Período:', 14, 45);

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(`Total Entradas: R$ ${totalIncome.toFixed(2)}`, 14, 52);
    doc.text(`Total Saídas: R$ ${totalExpense.toFixed(2)}`, 80, 52);
    doc.text(`Saldo Líquido: R$ ${balance.toFixed(2)}`, 145, 52);

    // Table Data
    const tableRows = filteredTransactions.map((tx) => {
      const cat = categories.find((c) => c.id === tx.categoryId)?.name || '-';
      const acc = accounts.find((a) => a.id === tx.accountId)?.name || '-';
      return [
        formatDate(tx.date),
        tx.description,
        cat,
        acc,
        tx.type === 'income' ? 'Receita' : 'Despesa',
        `${tx.currency || 'BRL'} ${tx.amount.toFixed(2)}`,
      ];
    });

    autoTable(doc, {
      startY: 60,
      head: [['Data', 'Descrição', 'Categoria', 'Conta', 'Tipo', 'Valor']],
      body: tableRows,
      theme: 'grid',
      headStyles: {
        fillColor: [18, 18, 18],
        textColor: [255, 255, 255],
        fontStyle: 'bold',
      },
      styles: {
        fontSize: 8,
        cellPadding: 3,
      },
      alternateRowStyles: {
        fillColor: [245, 245, 245],
      },
    });

    doc.save(`relatorio_financeiro_${startDate}_a_${endDate}.pdf`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl sm:text-4xl font-black uppercase tracking-tight text-white">
            Relatórios & <span className="text-white/40">Exportação</span>
          </h1>
          <p className="text-xs text-white/50">
            Filtre lançamentos por período, categoria e conta, e exporte relatórios em PDF ou CSV.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={handleExportPDF}
            className="flex items-center gap-2 rounded-full bg-white/5 border border-white/15 px-5 py-2.5 text-[11px] font-black uppercase tracking-wider text-white hover:bg-white/10 transition"
          >
            <FileText className="h-4 w-4 text-[#818CF8]" />
            <span>Baixar PDF</span>
          </button>

          <button
            onClick={handleExportCSV}
            className="flex items-center gap-2 rounded-full bg-white px-6 py-2.5 text-[11px] font-black uppercase tracking-widest text-black hover:bg-slate-200 transition shadow-md"
          >
            <Download className="h-4 w-4" />
            <span>Exportar CSV</span>
          </button>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="rounded-3xl border border-white/10 bg-[#121212] p-5 shadow-md space-y-4">
        <div className="flex items-center gap-2 border-b border-white/10 pb-3">
          <Filter className="h-4 w-4 text-[#818CF8]" />
          <h2 className="text-xs font-black uppercase tracking-widest text-white">
            Filtros do Relatório
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {/* Date Start */}
          <div>
            <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-white/40 mb-1">
              Data Inicial
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-mono font-bold text-white focus:outline-none focus:border-white"
            />
          </div>

          {/* Date End */}
          <div>
            <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-white/40 mb-1">
              Data Final
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-mono font-bold text-white focus:outline-none focus:border-white"
            />
          </div>

          {/* Category Filter */}
          <div>
            <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-white/40 mb-1">
              Categoria
            </label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full rounded-2xl border border-white/10 bg-[#1A1A1A] px-3 py-2 text-xs font-bold text-white focus:outline-none"
            >
              <option value="all">Todas Categorias</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.type === 'income' ? 'Receita' : 'Despesa'})
                </option>
              ))}
            </select>
          </div>

          {/* Account Filter */}
          <div>
            <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-white/40 mb-1">
              Conta / Cartão
            </label>
            <select
              value={selectedAccount}
              onChange={(e) => setSelectedAccount(e.target.value)}
              className="w-full rounded-2xl border border-white/10 bg-[#1A1A1A] px-3 py-2 text-xs font-bold text-white focus:outline-none"
            >
              <option value="all">Todas as Contas</option>
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name} ({a.currency || 'BRL'})
                </option>
              ))}
            </select>
          </div>

          {/* Type Filter */}
          <div>
            <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-white/40 mb-1">
              Tipo
            </label>
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value as any)}
              className="w-full rounded-2xl border border-white/10 bg-[#1A1A1A] px-3 py-2 text-xs font-bold text-white focus:outline-none"
            >
              <option value="all">Todos os Tipos</option>
              <option value="income">Apenas Receitas</option>
              <option value="expense">Apenas Despesas</option>
            </select>
          </div>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-3xl border border-white/10 bg-[#121212] p-5 text-white shadow-md">
          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-white/40">Entradas Filtradas</span>
          <p className="text-2xl font-mono font-bold text-[#4ADE80] mt-1">{formatCurrency(totalIncome)}</p>
        </div>
        <div className="rounded-3xl border border-white/10 bg-[#121212] p-5 text-white shadow-md">
          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-white/40">Saídas Filtradas</span>
          <p className="text-2xl font-mono font-bold text-[#F87171] mt-1">{formatCurrency(totalExpense)}</p>
        </div>
        <div className="rounded-3xl border border-white/10 bg-[#121212] p-5 text-white shadow-md">
          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-white/40">Resultado Líquido</span>
          <p
            className={`text-2xl font-mono font-bold mt-1 ${
              balance >= 0 ? 'text-[#4ADE80]' : 'text-[#F87171]'
            }`}
          >
            {formatCurrency(balance)}
          </p>
        </div>
      </div>

      {/* Comparison Chart: Receitas vs Despesas (6 meses) */}
      <div className="rounded-3xl border border-white/10 bg-[#121212] p-6 shadow-md">
        <h2 className="text-lg font-black uppercase tracking-tight text-white mb-1">
          Evolução Histórica (6 Meses)
        </h2>
        <p className="text-xs text-white/50 mb-6">Comparativo entre entradas e saídas gerais</p>

        <div className="h-72 w-full font-mono">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={monthComparisonData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#262626" />
              <XAxis dataKey="month" stroke="#737373" fontSize={11} />
              <YAxis
                stroke="#737373"
                fontSize={11}
                tickFormatter={(v) => `R$${v}`}
              />
              <Tooltip
                formatter={(val: number) => formatCurrency(val)}
                contentStyle={{
                  borderRadius: '16px',
                  backgroundColor: '#0A0A0A',
                  borderColor: '#262626',
                  color: '#fff',
                  fontFamily: 'JetBrains Mono',
                }}
              />
              <Legend />
              <Bar dataKey="Receita" fill="#4ADE80" radius={[6, 6, 0, 0]} />
              <Bar dataKey="Despesa" fill="#F87171" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Category Expenses Breakdown */}
      <div className="rounded-3xl border border-white/10 bg-[#121212] p-6 shadow-md">
        <h2 className="text-lg font-black uppercase tracking-tight text-white mb-1">
          Maiores Gastos por Categoria
        </h2>
        <p className="text-xs text-white/50 mb-6">Ranking de categorias para as despesas filtradas</p>

        <div className="h-64 w-full font-mono">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={categoryBarData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#262626" />
              <XAxis type="number" stroke="#737373" fontSize={11} tickFormatter={(v) => `R$${v}`} />
              <YAxis type="category" dataKey="category" stroke="#737373" fontSize={11} width={120} />
              <Tooltip
                formatter={(val: number) => formatCurrency(val)}
                contentStyle={{
                  borderRadius: '16px',
                  backgroundColor: '#0A0A0A',
                  borderColor: '#262626',
                  color: '#fff',
                  fontFamily: 'JetBrains Mono',
                }}
              />
              <Bar dataKey="Gasto" fill="#818CF8" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

