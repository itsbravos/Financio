import { Category, Transaction } from '../types';

export interface ImportedRow {
  date: string; // YYYY-MM-DD
  description: string;
  amount: number; // signed: negative = money out
}

function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Bank files are often Windows-1252; fall back to it when the bytes are not valid UTF-8. */
export function decodeFileBytes(buffer: ArrayBuffer): string {
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(buffer);
  } catch {
    return new TextDecoder('windows-1252').decode(buffer);
  }
}

export function parseDate(raw: string): string | null {
  const value = raw.trim();
  let m = value.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) {
    const ofx = value.match(/^(\d{4})(\d{2})(\d{2})/);
    if (ofx) m = ofx;
  }
  if (m) return isValidDate(+m[1], +m[2], +m[3]) ? `${m[1]}-${m[2]}-${m[3]}` : null;

  const br = value.match(/^(\d{1,2})[/\-.](\d{1,2})[/\-.](\d{2}|\d{4})$/);
  if (br) {
    const year = br[3].length === 2 ? 2000 + Number(br[3]) : Number(br[3]);
    const month = Number(br[2]);
    const day = Number(br[1]);
    if (!isValidDate(year, month, day)) return null;
    return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  }
  return null;
}

function isValidDate(year: number, month: number, day: number): boolean {
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
}

/** Accepts "1.234,56", "1,234.56", "-45.9", "R$ 10,00", "(10,00)" and "10,00-". */
export function parseAmount(raw: string): number | null {
  let value = raw.trim().replace(/[R$\s ]/g, '');
  if (!value) return null;

  let negative = false;
  if (/^\(.*\)$/.test(value)) {
    negative = true;
    value = value.slice(1, -1);
  }
  if (value.endsWith('-')) {
    negative = true;
    value = value.slice(0, -1);
  }
  if (value.startsWith('-')) {
    negative = !negative;
    value = value.slice(1);
  } else if (value.startsWith('+')) {
    value = value.slice(1);
  }
  if (!/^[\d.,]+$/.test(value) || !/\d/.test(value)) return null;

  const lastComma = value.lastIndexOf(',');
  const lastDot = value.lastIndexOf('.');
  if (lastComma > lastDot) {
    value = value.replace(/\./g, '').replace(',', '.');
  } else if (lastComma >= 0) {
    value = value.replace(/,/g, '');
  }
  if ((value.match(/\./g) || []).length > 1) return null;

  const parsed = Number(value);
  if (!isFinite(parsed)) return null;
  return negative ? -parsed : parsed;
}

function parseOfx(text: string): ImportedRow[] {
  const rows: ImportedRow[] = [];
  const blocks = text.split(/<STMTTRN>/i).slice(1);
  for (const block of blocks) {
    const tag = (name: string) => {
      const match = block.match(new RegExp(`<${name}>([^<\\r\\n]*)`, 'i'));
      return match ? match[1].trim() : '';
    };
    const date = parseDate(tag('DTPOSTED'));
    const amount = parseAmount(tag('TRNAMT'));
    const description = tag('MEMO') || tag('NAME') || 'Lançamento importado';
    if (date && amount !== null && amount !== 0) rows.push({ date, description, amount });
  }
  return rows;
}

function splitCsvLine(line: string, delimiter: string): string[] {
  const cells: string[] = [];
  let current = '';
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (quoted) {
      if (char === '"' && line[i + 1] === '"') {
        current += '"';
        i++;
      } else if (char === '"') {
        quoted = false;
      } else {
        current += char;
      }
    } else if (char === '"') {
      quoted = true;
    } else if (char === delimiter) {
      cells.push(current);
      current = '';
    } else {
      current += char;
    }
  }
  cells.push(current);
  return cells.map((c) => c.trim());
}

function parseCsv(text: string): ImportedRow[] {
  const lines = text.split(/\r?\n/).filter((l) => l.trim());
  if (lines.length === 0) return [];

  const count = (char: string) => lines[0].split(char).length - 1;
  const delimiter = [';', '\t', ','].reduce((best, char) => (count(char) > count(best) ? char : best), ';');
  const table = lines.map((line) => splitCsvLine(line, delimiter));

  // Header-based column mapping when the first row names its columns
  const header = table[0].map(normalize);
  const find = (pattern: RegExp) => header.findIndex((h) => pattern.test(h));
  let dateCol = find(/^(data|date|dt)/);
  let descCol = find(/descri|histor|memo|lancamento|estabelecimento|title|titulo|detalhe|identificador/);
  let amountCol = find(/^(valor|amount|quantia|montante)/);
  const hasHeader = dateCol >= 0 && amountCol >= 0;

  const rows: ImportedRow[] = [];
  for (const cells of hasHeader ? table.slice(1) : table) {
    if (!hasHeader) {
      // No header: first date-like cell, last number-like cell, longest remaining text
      dateCol = cells.findIndex((c) => parseDate(c) !== null);
      amountCol = -1;
      for (let i = cells.length - 1; i >= 0; i--) {
        if (i !== dateCol && parseAmount(cells[i]) !== null) {
          amountCol = i;
          break;
        }
      }
      descCol = -1;
      cells.forEach((c, i) => {
        if (i !== dateCol && i !== amountCol && c.length > (cells[descCol]?.length ?? 0)) descCol = i;
      });
    }
    const date = dateCol >= 0 ? parseDate(cells[dateCol] || '') : null;
    const amount = amountCol >= 0 ? parseAmount(cells[amountCol] || '') : null;
    if (!date || amount === null || amount === 0) continue;
    rows.push({ date, description: (descCol >= 0 && cells[descCol]) || 'Lançamento importado', amount });
  }
  return rows;
}

export function parseStatement(text: string, fileName: string): ImportedRow[] {
  const isOfx = /\.(ofx|qfx)$/i.test(fileName) || /<OFX>|<STMTTRN>/i.test(text);
  return isOfx ? parseOfx(text) : parseCsv(text);
}

/**
 * Picks a category for an imported row: first the one used the last time the
 * same description was recorded, then a category/subcategory whose name appears
 * in the description, and finally "Outros" (or the first of that type).
 */
export function guessCategory(
  description: string,
  type: 'income' | 'expense',
  categories: Category[],
  history: Transaction[]
): { categoryId: string; subcategoryId?: string } {
  const candidates = categories.filter((c) => c.type === type);
  const target = normalize(description);

  const previous = history.find(
    (tx) => tx.type === type && normalize(tx.description) === target && candidates.some((c) => c.id === tx.categoryId)
  );
  if (previous) return { categoryId: previous.categoryId, subcategoryId: previous.subcategoryId };

  for (const cat of candidates) {
    const sub = cat.subcategories.find((s) => s.name.length >= 4 && target.includes(normalize(s.name)));
    if (sub) return { categoryId: cat.id, subcategoryId: sub.id };
    if (cat.name.length >= 4 && target.includes(normalize(cat.name))) return { categoryId: cat.id };
  }

  const fallback = candidates.find((c) => /outros/i.test(c.name)) || candidates[0] || categories[0];
  return { categoryId: fallback?.id || 'cat-outros' };
}

export function isDuplicate(row: ImportedRow, accountId: string, existing: Transaction[]): boolean {
  const amount = Math.abs(row.amount);
  const description = normalize(row.description);
  return existing.some(
    (tx) =>
      tx.accountId === accountId &&
      tx.date === row.date &&
      Math.abs(tx.amount - amount) < 0.005 &&
      normalize(tx.description) === description
  );
}
