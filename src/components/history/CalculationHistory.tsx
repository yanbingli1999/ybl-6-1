import { useSolarStore } from '@/store/useSolarStore';
import { Clock, Ruler, Compass, Zap, DollarSign } from 'lucide-react';
import { ORIENTATION_LABELS } from '../../../shared/types';
import { formatDateTime } from '@/utils/formatters';

export default function CalculationHistory() {
  const schemes = useSolarStore((s) => s.schemes);
  const activeSchemeId = useSolarStore((s) => s.activeSchemeId);
  const calculateHistory = useSolarStore((s) => s.calculateHistory);

  const activeScheme = schemes.find((s) => s.id === activeSchemeId) ?? null;

  const history = calculateHistory
    .filter((h) => h.schemeId === activeSchemeId)
    .slice(0, 20);

  if (!activeScheme) {
    return (
      <div className="flex h-48 items-center justify-center text-sm text-ink-400">
        请先选择一个方案
      </div>
    );
  }

  if (history.length === 0) {
    return (
      <div className="flex h-48 flex-col items-center justify-center gap-2 text-center">
        <Clock className="h-8 w-8 text-ink-300" />
        <p className="text-sm text-ink-400">
          暂无历史估算记录，修改参数后会自动保存
        </p>
      </div>
    );
  }

  return (
    <div className="max-h-[380px] space-y-2 overflow-y-auto scroll-thin pr-1">
      {history.map((item, idx) => (
        <div
          key={`${item.schemeId}-${item.timestamp}-${idx}`}
          className="rounded-xl border border-ink-100 bg-white p-4 transition-all hover:border-solar-200 hover:shadow-sm"
        >
          <div className="mb-2.5 flex items-center gap-1.5 text-xs text-ink-500">
            <Clock className="h-3.5 w-3.5" />
            <span>{formatDateTime(item.timestamp)}</span>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <div className="flex items-center gap-1.5">
              <Ruler className="h-4 w-4 text-solar-500" />
              <div className="flex flex-col">
                <span className="text-[10px] text-ink-400">屋顶面积</span>
                <span className="text-sm font-medium text-ink-700">
                  {item.paramsSnapshot.roofArea} ㎡
                </span>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <Compass className="h-4 w-4 text-sky-500" />
              <div className="flex flex-col">
                <span className="text-[10px] text-ink-400">朝向</span>
                <span className="text-sm font-medium text-ink-700">
                  {ORIENTATION_LABELS[item.paramsSnapshot.orientation]}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <Zap className="h-4 w-4 text-amber-500" />
              <div className="flex flex-col">
                <span className="text-[10px] text-ink-400">组件效率</span>
                <span className="text-sm font-medium text-ink-700">
                  {item.paramsSnapshot.moduleEfficiency}%
                </span>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <DollarSign className="h-4 w-4 text-emerald-500" />
              <div className="flex flex-col">
                <span className="text-[10px] text-ink-400">电价</span>
                <span className="text-sm font-medium text-ink-700">
                  ¥{item.paramsSnapshot.electricityPrice.toFixed(2)}/kWh
                </span>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
