import { CurrencyCode } from '../types';

export const CURRENCY_SYMBOLS: Record<CurrencyCode, string> = {
  BRL: 'R$',
  USD: '$',
  EUR: '€',
  GBP: '£',
  CAD: 'C$',
  JPY: '¥',
  ARS: 'ARS$',
  CLP: 'CLP$',
  MXN: 'MX$',
};

export const CURRENCY_NAMES: Record<CurrencyCode, string> = {
  BRL: 'Real Brasileiro (BRL)',
  USD: 'Dólar Americano (USD)',
  EUR: 'Euro (EUR)',
  GBP: 'Libras Esterlinas (GBP)',
  CAD: 'Dólar Canadense (CAD)',
  JPY: 'Iene Japonês (JPY)',
  ARS: 'Peso Argentino (ARS)',
  CLP: 'Peso Chileno (CLP)',
  MXN: 'Peso Mexicano (MXN)',
};

export function formatCurrency(value: number, currency: CurrencyCode = 'BRL'): string {
  if (isNaN(value)) value = 0;

  try {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: currency,
      maximumFractionDigits: currency === 'JPY' ? 0 : 2,
    }).format(value);
  } catch {
    const symbol = CURRENCY_SYMBOLS[currency] || 'R$';
    return `${symbol} ${value.toFixed(2)}`;
  }
}

export function convertAmount(
  amount: number,
  fromCurr: CurrencyCode = 'BRL',
  toCurr: CurrencyCode = 'BRL',
  rates: Record<string, number> = {}
): number {
  if (fromCurr === toCurr) return amount;
  if (!rates || Object.keys(rates).length === 0) {
    // Basic standard fallback conversion if no rates map loaded
    const fallbackRatesToBrl: Record<string, number> = {
      BRL: 1.0,
      USD: 5.65,
      EUR: 6.15,
      GBP: 7.25,
      CAD: 4.10,
      JPY: 0.036,
      ARS: 0.006,
      CLP: 0.006,
      MXN: 0.31,
    };
    const brlVal = amount * (fallbackRatesToBrl[fromCurr] || 1);
    return brlVal / (fallbackRatesToBrl[toCurr] || 1);
  }

  // Rates from backend are relative to base
  // e.g. if rates are relative to base currency (like BRL or USD):
  // rate[X] = price of 1 base in X
  const rateFrom = rates[fromCurr] || 1;
  const rateTo = rates[toCurr] || 1;

  // Amount in base currency:
  const amountInBase = amount / rateFrom;
  return amountInBase * rateTo;
}

export function formatDate(dateString: string): string {
  if (!dateString) return '';
  const parts = dateString.split('-');
  if (parts.length === 3) {
    const [year, month, day] = parts;
    return `${day}/${month}/${year}`;
  }
  return dateString;
}

export function getCurrentMonthFormatted(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

export function getMonthName(monthISO: string): string {
  if (!monthISO) return '';
  const [year, month] = monthISO.split('-');
  const date = new Date(parseInt(year), parseInt(month) - 1, 1);
  return date.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
}

