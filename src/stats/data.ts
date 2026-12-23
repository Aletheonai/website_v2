/* The dashboard's data: the ranges, the collector's /stats answer, names and number formats, and the CSV file. */
import { STATS_URL } from './config';

export const RANGES = [
  { id: '7', label: '7 days', days: 7 },
  { id: '30', label: '30 days', days: 30 },
  { id: '90', label: '90 days', days: 90 },
  { id: '365', label: '12 months', days: 365 },
  { id: 'all', label: 'All', days: null },
] as const;
export type Range = (typeof RANGES)[number];

type Sums = { visits: number; views: number };
export type Day = Sums & { day: string };
export type Stats = {
  from: string;
  to: string;
  firstDay: string | null;
  totals: Sums & { countries: number };
  days: Day[];
  pages: (Sums & { page: string })[];
  countries: (Sums & { country: string })[];
  rows?: (Day & { page: string; country: string })[];
};

export class WrongPassword extends Error {}

const DAY_MS = 86_400_000;
const BEFORE_LAUNCH = '2026-01-01';
const toDay = (ms: number) => new Date(ms).toISOString().slice(0, 10);

/** Ask the collector for a range. Days are UTC, as the collector counts them. */
export async function loadStats(password: string, range: Range, { rows = false, signal }: { rows?: boolean; signal?: AbortSignal } = {}) {
  // A header can only carry plain characters, so anything else cannot be the password.
  if (!/^[\x20-\x7e]+$/.test(password)) throw new WrongPassword();

  const now = Date.now();
  const query = new URLSearchParams({
    from: range.days === null ? BEFORE_LAUNCH : toDay(now - (range.days - 1) * DAY_MS),
    to: toDay(now),
    ...(rows && { rows: '1' }),
  });
  const response = await fetch(`${STATS_URL}/stats?${query}`, {
    headers: { Authorization: `Bearer ${password}` },
    credentials: 'omit',
    signal,
  });
  if (response.status === 401) throw new WrongPassword();
  if (!response.ok) throw new Error(`The collector answered ${response.status}`);
  return (await response.json()) as Stats;
}

/** Every day of the range, with zeros where nothing was counted. "All" starts on the first day with data. */
export function everyDay(stats: Stats, range: Range): Day[] {
  const counted = new Map(stats.days.map((d) => [d.day, d]));
  const start = Date.parse(range.days === null && stats.firstDay ? stats.firstDay : stats.from);
  const days: Day[] = [];
  for (let ms = start; ms <= Date.parse(stats.to); ms += DAY_MS) {
    const day = toDay(ms);
    days.push(counted.get(day) ?? { day, visits: 0, views: 0 });
  }
  return days;
}

/* ---- Names and formats --------------------------------------------------------------------------------------------- */

const PAGE_NAMES: Record<string, string> = {
  '/': 'Home',
  '/eon/': 'Eon',
  '/privacy-policy.html': 'Privacy policy',
  '/terms-of-service.html': 'Terms of service',
};
export const pageName = (page: string) => PAGE_NAMES[page] ?? 'Other';

const regions = new Intl.DisplayNames(['en'], { type: 'region', fallback: 'code' });
export const countryName = (code: string) => (code === 'XX' ? 'Unknown' : (regions.of(code) ?? code));

const numbers = new Intl.NumberFormat('en');
export const formatNumber = (n: number) => numbers.format(n);

export function formatShare(part: number, whole: number) {
  if (whole === 0) return '0%';
  const percent = (part / whole) * 100;
  return percent > 0 && percent < 1 ? '<1%' : `${Math.round(percent)}%`;
}

const dateFormat = (options: Intl.DateTimeFormatOptions) => {
  const format = new Intl.DateTimeFormat('en-GB', { ...options, timeZone: 'UTC' });
  return (day: string) => format.format(new Date(day));
};
export const formatDay = dateFormat({ day: 'numeric', month: 'short', year: 'numeric' });
export const formatDayLong = dateFormat({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
export const formatDayTick = dateFormat({ day: 'numeric', month: 'short' });
export const formatMonthTick = dateFormat({ month: 'short', year: 'numeric' });

/* ---- CSV ----------------------------------------------------------------------------------------------------------- */

/** One line per day, page and country: everything the collector holds for the range. */
export function downloadCsv({ rows = [], from, to }: Stats, range: Range) {
  const quote = (value: string | number) => (/[",\n]/.test(String(value)) ? `"${String(value).replace(/"/g, '""')}"` : value);
  const lines = [
    ['date', 'page', 'country_code', 'country', 'visits', 'page_views'],
    ...rows.map((r) => [r.day, pageName(r.page), r.country, countryName(r.country), r.visits, r.views]),
  ].map((line) => line.map(quote).join(','));

  // The byte-order mark makes spreadsheet programs read accented country names correctly.
  const url = URL.createObjectURL(new Blob([`\ufeff${lines.join('\r\n')}\r\n`], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `aletheon-visits-${range.days === null ? 'all' : from}-to-${to}.csv`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
