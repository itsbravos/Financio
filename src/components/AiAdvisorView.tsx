import React, { useState } from 'react';
import {
  Sparkles,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  Lightbulb,
  Award,
  TrendingUp,
  MessageSquare,
  ArrowRight,
} from 'lucide-react';
import { Transaction, Budget, Account, Goal, AiAnalysis } from '../types';
import { formatCurrency } from '../utils/formatters';
import { API_BASE_URL } from '../utils/apiBase';

interface AiAdvisorViewProps {
  transactions: Transaction[];
  budgets: Budget[];
  accounts: Account[];
  goals: Goal[];
  currentMonth: string;
}

export const AiAdvisorView: React.FC<AiAdvisorViewProps> = ({
  transactions,
  budgets,
  accounts,
  goals,
  currentMonth,
}) => {
  const [analysis, setAnalysis] = useState<AiAnalysis | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerateAnalysis = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_BASE_URL}/api/ai/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transactions,
          budgets,
          accounts,
          goals,
          month: currentMonth,
        }),
      });

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || 'Erro ao gerar análise');
      }

      setAnalysis(data.analysis);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Falha ao conectar com o serviço de IA do Gemini.');
    } finally {
      setIsLoading(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-emerald-500 border-emerald-500';
    if (score >= 60) return 'text-amber-500 border-amber-500';
    return 'text-rose-500 border-rose-500';
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-3xl bg-[#121212] p-8 text-white shadow-xl border border-white/10">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-white border border-white/15">
              <Sparkles className="h-3.5 w-3.5 text-indigo-300" />
              <span>Gemini Financial Coach</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-black uppercase tracking-tight text-white">
              Consultor <span className="text-white/40">Financeiro IA</span>
            </h1>
            <p className="text-xs text-white/50 max-w-xl">
              Análise inteligente das suas movimentações, pontuação de saúde financeira e orientações personalizadas para atingir suas metas.
            </p>
          </div>

          <button
            onClick={handleGenerateAnalysis}
            disabled={isLoading}
            className="flex items-center gap-2 rounded-full bg-white px-6 py-3 text-[11px] font-black uppercase tracking-widest text-black shadow-lg hover:bg-slate-200 disabled:opacity-50 transition shrink-0"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Analisando...</span>
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                <span>Analisar Finanças</span>
              </>
            )}
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-3 rounded-2xl bg-rose-500/10 p-5 text-xs font-mono font-bold text-[#F87171] border border-rose-500/20">
          <AlertTriangle className="h-5 w-5 shrink-0 text-[#F87171]" />
          <span>{error}</span>
        </div>
      )}

      {/* Analysis Result Display */}
      {!analysis && !isLoading && (
        <div className="rounded-3xl border border-white/10 bg-[#121212] p-12 text-center shadow-md">
          <Award className="mx-auto h-12 w-12 text-white/20 mb-3" />
          <h2 className="text-base font-black uppercase tracking-widest text-white">
            Obtenha um Raio-X da sua Saúde Financeira
          </h2>
          <p className="mt-2 text-xs text-white/40 max-w-md mx-auto">
            Clique no botão acima para a IA examinar seu saldo, orçamento por categoria, gastos do mês e andamento das suas metas.
          </p>
        </div>
      )}

      {analysis && (
        <div className="space-y-6">
          {/* Score & Summary Card */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {/* Health Score Gauge */}
            <div className="rounded-3xl border border-white/10 bg-[#121212] p-6 text-center shadow-md flex flex-col items-center justify-center">
              <span className="text-[10px] font-black uppercase tracking-[0.25em] text-white/40">
                Pontuação de Saúde
              </span>
              <div
                className={`my-4 flex h-28 w-28 items-center justify-center rounded-full border-8 font-mono text-4xl font-bold shadow-inner ${getScoreColor(
                  analysis.score
                )}`}
              >
                {analysis.score}
              </div>
              <span className="text-xs font-black uppercase tracking-wider text-white">
                {analysis.score >= 80
                  ? '🟢 Excelente Controle'
                  : analysis.score >= 60
                  ? '⚠️ Equilibrado'
                  : '🔴 Requer Atenção'}
              </span>
            </div>

            {/* Summary Text */}
            <div className="md:col-span-2 rounded-3xl border border-white/10 bg-[#121212] p-6 shadow-md space-y-3">
              <div className="flex items-center gap-2 text-indigo-300">
                <Sparkles className="h-5 w-5" />
                <h2 className="text-base font-black uppercase tracking-wider text-white">
                  Diagnóstico do Mês
                </h2>
              </div>
              <p className="text-sm text-white/80 leading-relaxed font-medium">
                {analysis.summary}
              </p>
            </div>
          </div>

          {/* Highlights & Recommendations */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {/* Highlights */}
            <div className="rounded-3xl border border-white/10 bg-[#121212] p-6 shadow-md space-y-4">
              <div className="flex items-center gap-2 text-indigo-300">
                <TrendingUp className="h-5 w-5" />
                <h3 className="text-base font-black uppercase tracking-wider text-white">
                  Destaques e Observações
                </h3>
              </div>
              <ul className="space-y-3">
                {analysis.highlights?.map((h, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-xs text-white/80">
                    <CheckCircle2 className="h-4 w-4 text-[#4ADE80] shrink-0 mt-0.5" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Recommendations */}
            <div className="rounded-3xl border border-white/10 bg-[#121212] p-6 shadow-md space-y-4">
              <div className="flex items-center gap-2 text-amber-300">
                <Lightbulb className="h-5 w-5" />
                <h3 className="text-base font-black uppercase tracking-wider text-white">
                  Recomendações Práticas
                </h3>
              </div>
              <ul className="space-y-3">
                {analysis.recommendations?.map((r, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-xs text-white/80">
                    <ArrowRight className="h-4 w-4 text-amber-300 shrink-0 mt-0.5" />
                    <span>{r}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Category Advice if present */}
          {analysis.categoryAdvice && analysis.categoryAdvice.length > 0 && (
            <div className="rounded-3xl border border-white/10 bg-[#121212] p-6 shadow-md space-y-4">
              <h3 className="text-base font-black uppercase tracking-wider text-white">
                Dicas de Ajuste por Categoria
              </h3>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {analysis.categoryAdvice.map((ca, idx) => (
                  <div
                    key={idx}
                    className="rounded-2xl bg-white/5 border border-white/5 p-4"
                  >
                    <p className="text-xs font-black uppercase tracking-wider text-white">{ca.category}</p>
                    <p className="text-xs text-white/60 mt-1">{ca.advice}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
