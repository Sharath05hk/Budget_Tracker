export const pad = (n: number) => String(n).padStart(2, '0');

export const monthKey = (d: Date | string) => {
  const dd = typeof d === 'string' ? new Date(d) : d;
  return `${dd.getFullYear()}-${pad(dd.getMonth() + 1)}`;
};

export const todayISO = () => new Date().toISOString().slice(0, 10);

export const addMonths = (ym: string, delta: number) => {
  const [y, m] = ym.split('-').map(Number);
  const d = new Date(y, m - 1 + delta, 1);
  return monthKey(d);
};

export const fmtCurrency = (n: number, currency = 'USD') =>
  new Intl.NumberFormat(undefined, { style: 'currency', currency, maximumFractionDigits: 2 }).format(n);

export const monthLabel = (ym: string) =>
  new Date(`${ym}-01T00:00:00`).toLocaleDateString(undefined, { month: 'short', year: 'numeric' });

export function daysInMonth(ym: string) {
  const [y, m] = ym.split('-').map(Number);
  return new Date(y, m, 0).getDate();
}