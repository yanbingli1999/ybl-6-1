import { useSolarStore } from '../../store/useSolarStore';
import { cn } from '@/lib/utils';
import { formatCurrency, formatYears } from '../../utils/formatters';
import type { SensitivityItem } from '../../../shared/types';
import { BarChart3, TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface CellData {
  item: SensitivityItem | null;
  baseRevenue: number;
  basePayback: number;
}

function getCellBgClass(deltaRevenue: number, deltaPayback: number): string {
  const score = deltaRevenue - deltaPayback * 500;
  if (score > 1000) return 'bg-emerald-500/90 text-white';
  if (score > 0) return 'bg-emerald-200/80 text-emerald-800';
  if (score === 0) return 'bg-slate-100 text-slate-600';
  if (score > -1000) return 'bg-rose-200/80 text-rose-800';
  return 'bg-rose-500/90 text-white';
}

function DeltaIcon({ delta }: { delta: number }) {
  if (delta > 0) return <TrendingUp className="h-3 w-3" />;
  if (delta < 0) return <TrendingDown className="h-3 w-3" />;
  return <Minus className="h-3 w-3" />;
}

function SensitivityCell({ data }: { data: CellData }) {
  const { item, baseRevenue, basePayback } = data;
  if (!item) {
    return (
      <div className="flex h-full min-h-[76px] flex-col items-center justify-center gap-1 rounded-lg bg-slate-100 p-2 text-xs text-slate-400">
        —
      </div>
    );
  }

  const deltaRevenue = item.annualRevenue - baseRevenue;
  const deltaPayback = item.paybackYears - basePayback;
  const bgClass = getCellBgClass(deltaRevenue, deltaPayback);

  const revSign = deltaRevenue > 0 ? '+' : '';
  const pbSign = deltaPayback > 0 ? '+' : '';
  const pbLabel = isFinite(item.paybackYears)
    ? `${pbSign}${deltaPayback.toFixed(1)}年`
    : '无法回本';

  return (
    <div
      className={cn(
        'flex h-full min-h-[76px] flex-col items-center justify-center gap-1 rounded-lg p-2 text-xs shadow-sm transition-transform hover:scale-[1.02]',
        bgClass,
      )}
    >
      <div className="flex items-center gap-1 font-semibold">
        <DeltaIcon delta={deltaRevenue} />
        <span>{revSign}{formatCurrency(deltaRevenue)}</span>
      </div>
      <div className={cn('text-[10px] opacity-80', item.delta === 0 && 'opacity-70')}>
        回本 {pbLabel}
      </div>
    </div>
  );
}

const ROW_LABELS = [
  { key: 'efficiency', label: '组件效率', sub: '±10%' },
  { key: 'sunlight', label: '日照时长', sub: '±10%' },
  { key: 'price', label: '上网电价', sub: '±10%' },
] as const;

const COL_LABELS = [
  { key: 'm10', label: '-10%', cls: 'text-rose-600 bg-rose-50' },
  { key: 'base', label: '基准', cls: 'text-slate-700 bg-slate-50' },
  { key: 'p10', label: '+10%', cls: 'text-emerald-600 bg-emerald-50' },
] as const;

export default function SensitivityTable() {
  const { schemes, activeSchemeId } = useSolarStore();
  const activeScheme = schemes.find((s) => s.id === activeSchemeId) ?? null;

  const result = activeScheme?.result;
  const sensitivity = result?.sensitivity;

  if (!result || !sensitivity) {
    return (
      <div className="card flex h-full min-h-[300px] flex-col items-center justify-center gap-3 p-8 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-ink-100">
          <BarChart3 className="h-7 w-7 text-ink-400" />
        </div>
        <div>
          <h3 className="font-display text-lg text-ink-900">暂无敏感性数据</h3>
          <p className="mt-1 text-sm text-ink-500">
            请先填写有效的方案参数，系统将自动生成敏感性分析
          </p>
        </div>
      </div>
    );
  }

  const baseRevenue = result.annualRevenue;
  const basePayback = result.paybackYears;

  const baseItem: SensitivityItem = {
    annualRevenue: baseRevenue,
    paybackYears: basePayback,
    delta: 0,
  };

  const rowData: Record<string, { m10: SensitivityItem; base: SensitivityItem; p10: SensitivityItem }> = {
    efficiency: {
      m10: sensitivity.efficiencyM10,
      base: baseItem,
      p10: sensitivity.efficiencyP10,
    },
    sunlight: {
      m10: sensitivity.sunlightM10,
      base: baseItem,
      p10: sensitivity.sunlightP10,
    },
    price: {
      m10: sensitivity.priceM10,
      base: baseItem,
      p10: sensitivity.priceP10,
    },
  };

  return (
    <div className="card p-5">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="font-display text-lg text-ink-900">敏感性分析</h3>
          <p className="text-xs text-ink-500">关键参数 ±10% 对年收益与回本周期的影响</p>
        </div>
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-solar-gradient shadow-sm">
          <BarChart3 className="h-4 w-4 text-white" />
        </div>
      </div>

      <div className="overflow-x-auto scroll-thin">
        <table className="w-full min-w-[460px] border-separate border-spacing-y-2">
          <thead>
            <tr>
              <th className="w-[110px] pb-2 text-left text-xs font-medium text-ink-500">
                参数 \ 变化
              </th>
              {COL_LABELS.map((c) => (
                <th
                  key={c.key}
                  className={cn(
                    'w-1/3 rounded-lg px-2 py-2 text-center text-xs font-semibold',
                    c.cls,
                  )}
                >
                  {c.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ROW_LABELS.map((r) => (
              <tr key={r.key}>
                <td className="pr-3 align-top">
                  <div className="rounded-lg border border-ink-100 bg-white px-3 py-3">
                    <div className="text-sm font-semibold text-ink-800">{r.label}</div>
                    <div className="text-[11px] text-ink-400">{r.sub}</div>
                  </div>
                </td>
                {COL_LABELS.map((c) => {
                  const item = rowData[r.key][c.key as 'm10' | 'base' | 'p10'];
                  return (
                    <td key={c.key} className="px-1 align-top">
                      <SensitivityCell
                        data={{
                          item,
                          baseRevenue,
                          basePayback,
                        }}
                      />
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex items-center justify-between gap-2 border-t border-ink-100 pt-3 text-[11px] text-ink-500">
        <div className="flex items-center gap-2">
          <span className="inline-block h-3 w-6 rounded bg-rose-500/90" />
          <span>负面影响</span>
          <span className="inline-block h-3 w-6 rounded bg-slate-100" />
          <span>基准</span>
          <span className="inline-block h-3 w-6 rounded bg-emerald-500/90" />
          <span>正面影响</span>
        </div>
        <div className="text-ink-400">
          基准：{formatCurrency(baseRevenue)}/年 · {formatYears(basePayback)}
        </div>
      </div>
    </div>
  );
}
