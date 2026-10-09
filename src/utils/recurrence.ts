export type RecurrenceFrequency = 'monthly' | 'weekly' | 'yearly';

// Safety cap: weekly for ~10 years
export const MAX_RECURRENCE_OCCURRENCES = 520;

function toISODate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Dates (YYYY-MM-DD) on which a recurring transaction happens, from startDate
 * up to and including endDate. Monthly/yearly keep the original day and clamp
 * to the last day of shorter months (31 -> 30/28).
 */
export function getRecurrenceDates(
  startDate: string,
  endDate: string,
  frequency: RecurrenceFrequency
): string[] {
  if (!startDate || !endDate || endDate < startDate) return startDate ? [startDate] : [];

  const [year, month, day] = startDate.split('-').map(Number);
  const dates: string[] = [];

  for (let i = 0; i < MAX_RECURRENCE_OCCURRENCES; i++) {
    let occurrence: Date;
    if (frequency === 'weekly') {
      occurrence = new Date(year, month - 1, day + i * 7);
    } else {
      const monthsAhead = frequency === 'yearly' ? i * 12 : i;
      const lastDayOfMonth = new Date(year, month - 1 + monthsAhead + 1, 0).getDate();
      occurrence = new Date(year, month - 1 + monthsAhead, Math.min(day, lastDayOfMonth));
    }

    const iso = toISODate(occurrence);
    if (iso > endDate) break;
    dates.push(iso);
  }

  return dates;
}
