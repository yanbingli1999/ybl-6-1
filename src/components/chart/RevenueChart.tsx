import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
  type ChartOptions,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { useSolarStore } from '@/store/useSolarStore';
import { TrendingUp } from 'lucide-react';
import { formatCurrency } from '@/utils/formatters';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export default function RevenueChart() {
  const { schemes, activeSchemeId } = useSolarStore();
  const activeScheme = schemes.find((s) => s.id === activeSchemeId) ?? null;
  const result = activeScheme?.result;
  const revenueCurve = result?.revenueCurve ?? [];

  if (!activeScheme || !result || revenueCurve.length === 0) {
    return (
      <div className="card animate-fade-in-up">
        <div className="card-body flex flex-col items-center justify-center gap-3 py-16 text-center">
          <TrendingUp className="h-10 w-10 text-ink-300" />
          <h3 className="font-display text-lg text-ink-600">暂无收益曲线数据</h3>
          <p className="text-sm text-ink-400 max-w-sm">
            填写参数并保存后，将自动生成 25 年投资收益曲线和回本时间点
          </p>
        </div>
      </div>
    );
  }

  const labels = revenueCurve.map((p) => `第 ${p.year} 年`);
  const netValues = revenueCurve.map((p) => p.cumulative + p.cost);
  const zeroLine = revenueCurve.map(() => 0);

  const paybackIdx = revenueCurve.findIndex((p) => p.cumulative >= Math.abs(p.cost));
  const pointBgColors = netValues.map((_, i) =>
    paybackIdx >= 0 && i === paybackIdx ? '#10B981' : 'transparent'
  );
  const pointRadii = netValues.map((_, i) => (paybackIdx >= 0 && i === paybackIdx ? 7 : 0));
  const pointHoverRadii = netValues.map((_, i) => (paybackIdx >= 0 && i === paybackIdx ? 9 : 3));
  const paybackYear = paybackIdx >= 0 ? revenueCurve[paybackIdx].year : -1;

  const data = {
    labels,
    datasets: [
      {
        label: '累计净收益',
        data: netValues,
        borderColor: '#FF8A00',
        backgroundColor: 'rgba(255, 138, 0, 0.12)',
        fill: true,
        tension: 0.35,
        borderWidth: 3,
        pointBackgroundColor: pointBgColors,
        pointBorderColor: '#10B981',
        pointBorderWidth: paybackIdx >= 0 ? 2 : 0,
        pointRadius: pointRadii,
        pointHoverRadius: pointHoverRadii,
      },
      {
        label: '盈亏平衡线',
        data: zeroLine,
        borderColor: '#CBD5E1',
        borderDash: [6, 6],
        borderWidth: 1.5,
        pointRadius: 0,
        pointHoverRadius: 0,
        fill: false,
        tension: 0,
      },
    ],
  };

  const options: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'index',
      intersect: false,
    },
    plugins: {
      legend: {
        display: true,
        position: 'top',
        align: 'end',
        labels: {
          usePointStyle: true,
          pointStyle: 'circle',
          padding: 16,
          font: { size: 12, family: "'Noto Sans SC', sans-serif" },
          color: '#475569',
        },
      },
      tooltip: {
        backgroundColor: '#0F172A',
        titleColor: '#F1F5F9',
        bodyColor: '#E2E8F0',
        borderColor: 'rgba(255, 138, 0, 0.4)',
        borderWidth: 1,
        padding: 12,
        cornerRadius: 10,
        titleFont: { size: 13, family: "'Noto Sans SC', sans-serif" },
        bodyFont: { size: 12, family: "'Noto Sans SC', sans-serif" },
        callbacks: {
          title: (items) => {
            if (!items.length) return '';
            const idx = items[0].dataIndex;
            if (paybackIdx >= 0 && idx === paybackIdx) {
              return `第 ${revenueCurve[idx].year} 年 · 回本点 🎉`;
            }
            return items[0].label;
          },
          label: (ctx) => {
            if (ctx.datasetIndex === 1) return '';
            const val = ctx.parsed.y;
            return `累计净收益: ${formatCurrency(val)}`;
          },
          afterLabel: (ctx) => {
            if (ctx.datasetIndex !== 0 || ctx.dataIndex === 0) return '';
            const idx = ctx.dataIndex;
            const cumulative = revenueCurve[idx]?.cumulative ?? 0;
            const cost = revenueCurve[idx]?.cost ?? 0;
            return [
              `累计发电收益: ${formatCurrency(cumulative)}`,
              `初始投入: ${formatCurrency(cost)}`,
            ].join('\n');
          },
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: {
          color: '#94A3B8',
          font: { size: 11, family: "'Noto Sans SC', sans-serif" },
          maxRotation: 0,
          callback: (_, index) => {
            const yr = revenueCurve[index]?.year;
            if (yr === undefined) return '';
            if (yr % 5 === 0 || yr === 1 || yr === paybackYear) return `第 ${yr} 年`;
            return '';
          },
        },
      },
      y: {
        grid: { color: 'rgba(203, 213, 225, 0.35)' },
        ticks: {
          color: '#94A3B8',
          font: { size: 11, family: "'Noto Sans SC', sans-serif" },
          callback: (value) => {
            const num = Number(value);
            if (Math.abs(num) >= 10000) {
              return `¥${(num / 10000).toFixed(0)}万`;
            }
            return `¥${num.toLocaleString('zh-CN', { maximumFractionDigits: 0 })}`;
          },
        },
      },
    },
  };

  return (
    <div className="card animate-fade-in-up">
      <div className="card-header">
        <h3 className="flex items-center gap-2 font-display text-base text-ink-800">
          <TrendingUp className="h-4 w-4 text-solar-600" />
          25 年收益曲线
        </h3>
        {paybackIdx >= 0 && (
          <span className="tag tag-success">第 {revenueCurve[paybackIdx].year} 年回本</span>
        )}
      </div>
      <div className="card-body h-[340px]">
        <Line data={data} options={options} />
      </div>
    </div>
  );
}
