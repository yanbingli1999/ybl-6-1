export function formatCurrency(value: number | null | undefined): string {
  if (value === null || value === undefined || isNaN(value)) return '—';
  if (!isFinite(value)) return '∞';
  const abs = Math.abs(value);
  const sign = value < 0 ? '-' : '';
  if (abs >= 10000) {
    return `${sign}¥${(abs / 10000).toFixed(2)}万`;
  }
  return `${sign}¥${abs.toLocaleString('zh-CN', { maximumFractionDigits: 2 })}`;
}

export function formatNumber(value: number | null | undefined, digits = 0): string {
  if (value === null || value === undefined || isNaN(value)) return '—';
  if (!isFinite(value)) return '∞';
  return value.toLocaleString('zh-CN', { maximumFractionDigits: digits, minimumFractionDigits: digits });
}

export function formatYears(value: number | null | undefined): string {
  if (value === null || value === undefined || isNaN(value)) return '—';
  if (!isFinite(value)) return '永远无法回本';
  return `${value.toFixed(1)} 年`;
}

export function formatKwh(value: number | null | undefined): string {
  if (value === null || value === undefined || isNaN(value)) return '—';
  if (value >= 10000) {
    return `${(value / 10000).toFixed(2)} 万 kWh`;
  }
  return `${value.toLocaleString('zh-CN', { maximumFractionDigits: 1 })} kWh`;
}

export function formatTons(value: number | null | undefined): string {
  if (value === null || value === undefined || isNaN(value)) return '—';
  return `${value.toFixed(1)} 吨`;
}

export function formatPercent(value: number | null | undefined): string {
  if (value === null || value === undefined || isNaN(value)) return '—';
  const sign = value > 0 ? '+' : '';
  return `${sign}${value.toFixed(1)}%`;
}

export function formatDateTime(timestamp: number | null | undefined): string {
  if (!timestamp) return '—';
  const d = new Date(timestamp);
  const pad = (n: number) => n.toString().padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function getDeltaColor(delta: number): string {
  if (delta > 0) return 'text-emerald-600';
  if (delta < 0) return 'text-rose-600';
  return 'text-slate-500';
}

export function getDeltaBg(delta: number): string {
  if (delta > 5) return 'bg-emerald-500';
  if (delta > 0) return 'bg-emerald-200';
  if (delta > -5) return 'bg-rose-200';
  if (delta <= -5) return 'bg-rose-500';
  return 'bg-slate-200';
}
