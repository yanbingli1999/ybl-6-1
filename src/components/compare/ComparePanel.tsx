import { useSolarStore } from '../../store/useSolarStore';
import { cn } from '@/lib/utils';
import {
  GitCompare,
  X,
  ArrowUp,
  ArrowDown,
  LayoutGrid,
  Compass,
  Clock,
  CircleDollarSign,
  PiggyBank,
} from 'lucide-react';
import { ORIENTATION_LABELS } from '../../../shared/types';
import type { Orientation } from '../../../shared/types';
import {
  formatCurrency,
  formatYears,
} from '../../utils/formatters';

interface MetricDiffProps {
  label: string;
  icon: React.ReactNode;
  currentVal: string;
  compareVal: string;
  delta: number;
  deltaLabel: string;
  higherIsBetter: boolean;
}

function MetricDiff({
  label,
  icon,
  currentVal,
  compareVal,
  delta,
  deltaLabel,
  higherIsBetter,
}: MetricDiffProps) {
  const positive = higherIsBetter ? delta > 0 : delta < 0;
  const negative = higherIsBetter ? delta < 0 : delta > 0;
  const sign = delta > 0 ? '+' : '';

  return (
    <div className="flex items-start gap-2.5 rounded-lg border border-ink-100 bg-white p-2.5">
      <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-ink-50 text-ink-500">
        {icon}
      </div>
      <div className="min-w-0 flex-1">
        <div className="text-[11px] font-medium text-ink-500">{label}</div>
        <div className="mt-0.5 text-sm font-semibold text-ink-800 truncate">
          {compareVal}
        </div>
        {delta !== 0 && isFinite(delta) ? (
          <div
            className={cn(
              'mt-0.5 flex items-center gap-0.5 text-[11px] font-medium',
              positive && 'text-emerald-600',
              negative && 'text-rose-600',
            )}
          >
            {positive ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />}
            <span>
              {sign}
              {deltaLabel} · 对比当前
            </span>
          </div>
        ) : (
          <div className="mt-0.5 text-[11px] text-ink-400">
            当前 {currentVal}
          </div>
        )}
      </div>
    </div>
  );
}

export default function ComparePanel() {
  const {
    compareSchemeIds,
    schemes,
    removeFromCompare,
    activeSchemeId,
    switchScheme,
  } = useSolarStore();

  const activeScheme = schemes.find((s) => s.id === activeSchemeId) ?? null;
  const compareSchemes = compareSchemeIds
    .map((id) => schemes.find((s) => s.id === id))
    .filter(Boolean) as typeof schemes;

  if (compareSchemes.length === 0) {
    return (
      <div className="card flex h-full min-h-[300px] flex-col items-center justify-center gap-3 p-8 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-ink-100">
          <GitCompare className="h-7 w-7 text-ink-400" />
        </div>
        <div>
          <h3 className="font-display text-lg text-ink-900">暂无对比方案</h3>
          <p className="mt-1 text-sm text-ink-500">
            从方案列表点击「对比」按钮，最多支持 3 个方案同时对比
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="card p-5">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="font-display text-lg text-ink-900">方案对比</h3>
            <p className="text-xs text-ink-500">
              以当前方案为基准，横向比较关键指标差异
            </p>
          </div>
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-sky2-500 shadow-sm">
            <GitCompare className="h-4 w-4 text-white" />
          </div>
        </div>

        <div
          className={cn(
            'grid gap-3',
            compareSchemes.length === 1 && 'grid-cols-1',
            compareSchemes.length === 2 && 'grid-cols-1 md:grid-cols-2',
            compareSchemes.length === 3 && 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
          )}
        >
          {compareSchemes.map((scheme) => {
            const isActive = scheme.id === activeSchemeId;

            const areaDelta = activeScheme
              ? scheme.params.roofArea - activeScheme.params.roofArea
              : 0;
            const sameOrientation = activeScheme
              ? scheme.params.orientation === activeScheme.params.orientation
              : true;
            const paybackDelta =
              activeScheme && scheme.result && activeScheme.result
                ? scheme.result.paybackYears - activeScheme.result.paybackYears
                : 0;
            const revenueDelta =
              activeScheme && scheme.result && activeScheme.result
                ? scheme.result.annualRevenue - activeScheme.result.annualRevenue
                : 0;
            const profitDelta =
              activeScheme && scheme.result && activeScheme.result
                ? scheme.result.netProfit25Years - activeScheme.result.netProfit25Years
                : 0;

            return (
              <div
                key={scheme.id}
                onClick={() => !isActive && switchScheme(scheme.id)}
                className={cn(
                  'group flex cursor-pointer flex-col gap-3 rounded-xl border p-4 transition-all duration-200',
                  isActive
                    ? 'border-solar-400 bg-solar-50/50 ring-2 ring-solar-500/20'
                    : 'border-ink-100 bg-white hover:border-solar-300 hover:shadow-card-hover hover:-translate-y-0.5',
                )}
              >
                <div className="flex items-start gap-2">
                  <div
                    className={cn(
                      'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sm font-bold text-white',
                      isActive ? 'bg-solar-gradient' : 'bg-ink-400',
                    )}
                  >
                    {compareSchemeIds.indexOf(scheme.id) + 1}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div
                      className={cn(
                        'truncate text-sm font-semibold',
                        isActive ? 'text-solar-700' : 'text-ink-800',
                      )}
                    >
                      {scheme.name}
                    </div>
                    {isActive && (
                      <span className="mt-0.5 inline-block rounded-full bg-solar-100 px-2 py-0.5 text-[10px] font-medium text-solar-700">
                        当前方案
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeFromCompare(scheme.id);
                    }}
                    className="btn-danger h-7 w-7 !p-1.5 rounded-md opacity-70 transition-opacity hover:opacity-100"
                    title="移出对比"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-2">
                  <MetricDiff
                    label="屋顶面积"
                    icon={<LayoutGrid className="h-3.5 w-3.5" />}
                    currentVal={activeScheme ? `${activeScheme.params.roofArea} ㎡` : '—'}
                    compareVal={`${scheme.params.roofArea} ㎡`}
                    delta={areaDelta}
                    deltaLabel={`${areaDelta > 0 ? '+' : ''}${areaDelta} ㎡`}
                    higherIsBetter={true}
                  />
                  <MetricDiff
                    label="屋顶朝向"
                    icon={<Compass className="h-3.5 w-3.5" />}
                    currentVal={
                      activeScheme
                        ? ORIENTATION_LABELS[activeScheme.params.orientation as Orientation]
                        : '—'
                    }
                    compareVal={ORIENTATION_LABELS[scheme.params.orientation as Orientation]}
                    delta={sameOrientation ? 0 : 1}
                    deltaLabel="不同朝向"
                    higherIsBetter={true}
                  />
                  <MetricDiff
                    label="回本周期"
                    icon={<Clock className="h-3.5 w-3.5" />}
                    currentVal={activeScheme?.result ? formatYears(activeScheme.result.paybackYears) : '—'}
                    compareVal={scheme.result ? formatYears(scheme.result.paybackYears) : '—'}
                    delta={paybackDelta}
                    deltaLabel={`${paybackDelta > 0 ? '+' : ''}${paybackDelta.toFixed(1)} 年`}
                    higherIsBetter={false}
                  />
                  <MetricDiff
                    label="年收益"
                    icon={<CircleDollarSign className="h-3.5 w-3.5" />}
                    currentVal={activeScheme?.result ? formatCurrency(activeScheme.result.annualRevenue) : '—'}
                    compareVal={scheme.result ? formatCurrency(scheme.result.annualRevenue) : '—'}
                    delta={revenueDelta}
                    deltaLabel={formatCurrency(revenueDelta)}
                    higherIsBetter={true}
                  />
                  <MetricDiff
                    label="25年净利"
                    icon={<PiggyBank className="h-3.5 w-3.5" />}
                    currentVal={activeScheme?.result ? formatCurrency(activeScheme.result.netProfit25Years) : '—'}
                    compareVal={scheme.result ? formatCurrency(scheme.result.netProfit25Years) : '—'}
                    delta={profitDelta}
                    deltaLabel={formatCurrency(profitDelta)}
                    higherIsBetter={true}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex items-center justify-center gap-2 text-[11px] text-ink-400">
        <span className={cn('h-1.5 w-1.5 rounded-full', compareSchemes.length < 3 ? 'bg-emerald-400' : 'bg-amber-400')} />
        <span>支持最多 3 个方案同时对比（当前 {compareSchemes.length}/3）</span>
      </div>
    </div>
  );
}
