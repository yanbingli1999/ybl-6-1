import { Zap, DollarSign, RefreshCw, TrendingUp, Leaf, Gauge, Sparkles } from 'lucide-react';
import { useSolarStore } from '@/store/useSolarStore';
import { useCountUp } from '@/hooks/useCountUp';
import {
  formatCurrency,
  formatKwh,
  formatYears,
  formatTons,
  formatNumber,
} from '@/utils/formatters';
import MetricCard from './MetricCard';

export default function ResultCards() {
  const { schemes, activeSchemeId } = useSolarStore();
  const activeScheme = schemes.find((s) => s.id === activeSchemeId) ?? null;
  const result = activeScheme?.result;

  if (!activeScheme || !result) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="metric-card col-span-full flex flex-col items-center justify-center gap-2 py-10 text-center animate-fade-in-up">
          <Sparkles className="h-8 w-8 text-solar-400" />
          <h3 className="font-display text-lg text-ink-700">填写参数后查看结果</h3>
          <p className="text-sm text-ink-500 max-w-md">
            输入屋顶面积、朝向、电价等参数，系统将自动计算发电量、回本周期等关键指标
          </p>
        </div>
      </div>
    );
  }

  const { params } = activeScheme;
  const { annualGeneration, annualRevenue, paybackYears, netProfit25Years, co2Reduction } = result;
  const systemPower = (params.roofArea * params.moduleEfficiency) / 100;

  const genVal = useCountUp(annualGeneration, 800, 1);
  const revVal = useCountUp(annualRevenue, 800, 2);
  const paybackVal = useCountUp(paybackYears, 800, 1);
  const profitVal = useCountUp(netProfit25Years, 800, 2);
  const co2Val = useCountUp(co2Reduction, 800, 1);
  const powerVal = useCountUp(systemPower, 800, 1);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      <MetricCard
        icon={Zap}
        label="年发电量"
        value={formatKwh(genVal)}
        sub={`屋顶 ${params.roofArea}㎡ · 组件效率 ${params.moduleEfficiency}%`}
        delay={0}
      />
      <MetricCard
        icon={DollarSign}
        label="年收益"
        value={formatCurrency(revVal)}
        sub={`电价 ¥${params.electricityPrice}/kWh`}
        delay={80}
      />
      <MetricCard
        icon={RefreshCw}
        label="回本周期"
        value={formatYears(paybackVal)}
        sub={`初始投入 ${formatCurrency(params.installationCost)}`}
        highlight
        delay={160}
      />
      <MetricCard
        icon={TrendingUp}
        label="25 年净收益"
        value={formatCurrency(profitVal)}
        sub="含组件全生命周期衰减"
        delay={240}
      />
      <MetricCard
        icon={Leaf}
        label="年 CO₂ 减排"
        value={formatTons(co2Val)}
        sub="约等于种 50 棵树"
        delay={320}
      />
      <MetricCard
        icon={Gauge}
        label="系统功率"
        value={`${formatNumber(powerVal, 1)} kW`}
        sub="估算装机容量"
        delay={400}
      />
    </div>
  );
}
