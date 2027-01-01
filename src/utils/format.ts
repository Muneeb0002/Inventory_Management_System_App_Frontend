const CURRENCY_PREFIX = 'Rs.';

export function parseDecimal(value: number | string): number {
  const num = typeof value === 'string' ? Number(value) : value;
  return Number.isFinite(num) ? num : 0;
}

export function toDecimalString(value: number | string): string {
  return parseDecimal(value).toFixed(2);
}

export function formatCurrency(value: number | string): string {
  const amount = parseDecimal(value);
  const formatted = amount.toLocaleString('en-PK', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${CURRENCY_PREFIX} ${formatted}`;
}

export function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return iso;
  }
  return date.toLocaleDateString('en-PK', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
  });
}

export function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return iso;
  }
  return date.toLocaleString('en-PK', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function hasAtMostTwoDecimals(value: number | string): boolean {
  const raw = String(value).trim();
  return /^\d+(\.\d{1,2})?$/.test(raw);
}
