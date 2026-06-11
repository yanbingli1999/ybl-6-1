import { useState, useMemo } from 'react';
import { ChevronDown, Home, Sun, Wallet, FileText } from 'lucide-react';
import { useSolarStore } from '../../store/useSolarStore';
import { cn } from '@/lib/utils';
import type { SchemeParams, Orientation, ValidationError } from '../../../shared/types';
import { PARAM_RANGES } from '../../../shared/calculator';
import NumberInput from './NumberInput';
import OrientationSelect from './OrientationSelect';

type FieldKey = keyof SchemeParams;

interface CollapsibleCardProps {
  title: string;
  icon: React.ReactNode;
  iconBg: string;
  defaultOpen?: boolean;
  hint: string;
  children: React.ReactNode;
}

function CollapsibleCard({
  title,
  icon,
  iconBg,
  defaultOpen = true,
  hint,
  children,
}: CollapsibleCardProps) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="card overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center gap-3 px-5 py-3.5 text-left transition-colors hover:bg-ink-50"
      >
        <div className={cn('flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-white', iconBg)}>
          {icon}
        </div>
        <span className="font-display text-base text-ink-900">{title}</span>
        <ChevronDown
          className={cn(
            'ml-auto h-5 w-5 shrink-0 text-ink-400 transition-transform duration-200',
            open && 'rotate-180',
          )}
        />
      </button>
      {open && (
        <div className="animate-fade-in">
          <div className="space-y-4 px-5 pb-4 pt-1">{children}</div>
          <div className="border-t border-ink-100 bg-ink-50/60 px-5 py-2.5 text-[11px] text-ink-500">
            {hint}
          </div>
        </div>
      )}
    </div>
  );
}

function getFieldError(errors: ValidationError[], field: FieldKey): string | undefined {
  return errors.find((e) => e.field === field)?.message;
}

export default function ParamForm() {
  const { schemes, activeSchemeId, updateParams, getValidationErrors } = useSolarStore();

  const activeScheme = schemes.find((s) => s.id === activeSchemeId) ?? null;

  const errors = useMemo(
    () => (activeScheme ? getValidationErrors(activeScheme.params) : []),
    [activeScheme, getValidationErrors],
  );

  if (!activeScheme) {
    return (
      <div className="card flex h-full min-h-[420px] flex-col items-center justify-center gap-3 p-8 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-solar-100">
          <FileText className="h-7 w-7 text-solar-600" />
        </div>
        <div>
          <h3 className="font-display text-lg text-ink-900">暂无方案</h3>
          <p className="mt-1 text-sm text-ink-500">
            请先在顶部导航栏点击「新建方案」创建一个光伏估算方案
          </p>
        </div>
      </div>
    );
  }

  const params = activeScheme.params;
  const handleChange = <K extends FieldKey>(key: K, val: SchemeParams[K]) => {
    updateParams({ [key]: val } as Partial<SchemeParams>);
  };

  const roofRange = PARAM_RANGES.roofArea;
  const tiltRange = PARAM_RANGES.tiltAngle;
  const effRange = PARAM_RANGES.moduleEfficiency;
  const costRange = PARAM_RANGES.installationCost;
  const sunRange = PARAM_RANGES.avgSunlightHours;
  const priceRange = PARAM_RANGES.electricityPrice;

  return (
    <div className="flex flex-col gap-4">
      <CollapsibleCard
        title="屋顶参数"
        icon={<Home className="h-4 w-4" />}
        iconBg="bg-gradient-to-br from-sky-500 to-sky-600"
        hint="屋顶越大、朝向越佳、倾角合理，年发电量越高"
      >
        <NumberInput
          label="屋顶面积"
          value={params.roofArea}
          onChange={(v) => handleChange('roofArea', v)}
          min={roofRange.min}
          max={roofRange.max}
          step={roofRange.step}
          unit="m²"
          error={getFieldError(errors, 'roofArea')}
        />
        <OrientationSelect
          value={params.orientation as Orientation}
          onChange={(v) => handleChange('orientation', v)}
          label="屋顶朝向"
          error={getFieldError(errors, 'orientation')}
        />
        <NumberInput
          label="安装倾角"
          value={params.tiltAngle}
          onChange={(v) => handleChange('tiltAngle', v)}
          min={tiltRange.min}
          max={tiltRange.max}
          step={tiltRange.step}
          unit="°"
          error={getFieldError(errors, 'tiltAngle')}
        />
      </CollapsibleCard>

      <CollapsibleCard
        title="光伏系统"
        icon={<Sun className="h-4 w-4" />}
        iconBg="bg-solar-gradient"
        hint="组件效率影响发电量，安装成本决定回本周期"
      >
        <NumberInput
          label="组件转换效率"
          value={params.moduleEfficiency}
          onChange={(v) => handleChange('moduleEfficiency', v)}
          min={effRange.min}
          max={effRange.max}
          step={effRange.step}
          unit="%"
          error={getFieldError(errors, 'moduleEfficiency')}
        />
        <NumberInput
          label="系统安装成本"
          value={params.installationCost}
          onChange={(v) => handleChange('installationCost', v)}
          min={costRange.min}
          max={costRange.max}
          step={costRange.step}
          unit="元"
          error={getFieldError(errors, 'installationCost')}
        />
      </CollapsibleCard>

      <CollapsibleCard
        title="经济参数"
        icon={<Wallet className="h-4 w-4" />}
        iconBg="bg-gradient-to-br from-emerald-500 to-emerald-600"
        hint="日照时长和电价直接决定年收益与投资回报率"
      >
        <NumberInput
          label="日均有效日照"
          value={params.avgSunlightHours}
          onChange={(v) => handleChange('avgSunlightHours', v)}
          min={sunRange.min}
          max={sunRange.max}
          step={sunRange.step}
          unit="h"
          error={getFieldError(errors, 'avgSunlightHours')}
        />
        <NumberInput
          label="上网电价"
          value={params.electricityPrice}
          onChange={(v) => handleChange('electricityPrice', v)}
          min={priceRange.min}
          max={priceRange.max}
          step={priceRange.step}
          unit="元/kWh"
          error={getFieldError(errors, 'electricityPrice')}
        />
      </CollapsibleCard>
    </div>
  );
}
