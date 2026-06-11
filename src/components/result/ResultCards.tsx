import { Zap, DollarSign, RefreshCw, TrendingUp, Leaf, Gauge, Sparkles, AlertTriangle } from 'lucide-react';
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
  const params = activeScheme?.params;

  const annualGeneration = result?.annualGeneration ?? 0;
  const annualRevenue = result?.annualRevenue ?? 0;
  const paybackYears = result?.paybackYears ?? 0;
  const netProfit25Years = result?.netProfit25Years ?? 0;
  const co2Reduction = result?.co2Reduction ?? 0;
  const systemPower = params ? (params.roofArea * params.moduleEfficiency) / 100 : 0;

  const genAnim = useCountUp(isFinite(annualGeneration) ? annualGeneration : 0, 800, 1);
  const revAnim = useCountUp(isFinite(annualRevenue) ? annualRevenue : 0, 800, 2);
  const paybackAnim = useCountUp(isFinite(paybackYears) ? paybackYears : 0, 800, 1);
  const profitAnim = useCountUp(isFinite(netProfit25Years) ? netProfit25Years : 0, 800, 2);
  const co2Anim = useCountUp(isFinite(co2Reduction) ? co2Reduction : 0, 800, 1);
  const powerAnim = useCountUp(isFinite(systemPower) ? systemPower : 0, 800, 1);

  if (!activeScheme) {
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

  if (!result || !params) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="metric-card col-span-full flex flex-col items-center justify-center gap-2 py-10 text-center animate-fade-in-up">
          <AlertTriangle className="h-8 w-8 text-rose-400" />
          <h3 className="font-display text-lg text-ink-700">部分参数不合法，请检查输入</h3>
          <p className="text-sm text-ink-500 max-w-md">
            请检查屋顶面积、组件效率、电价等参数是否填写正确
          </p>
        </div>
      </div>
    );
  }

  const genVal = isFinite(annualGeneration) ? genAnim : annualGeneration;
  const revVal = isFinite(annualRevenue) ? revAnim : annualRevenue;
  const paybackVal = isFinite(paybackYears) ? paybackAnim : paybackYears;
  const profitVal = isFinite(netProfit25Years) ? profitAnim : netProfit25Years;
  const co2Val = isFinite(co2Reduction) ? co2Anim : co2Reduction;
  const powerVal = isFinite(systemPower) ? powerAnim : systemPower;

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
