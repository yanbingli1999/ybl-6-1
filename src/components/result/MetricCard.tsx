import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface MetricCardProps {
  icon: LucideIcon;
  label: string;
  value: string;
  sub?: string;
  highlight?: boolean;
  delay?: number;
}

export default function MetricCard({
  icon: Icon,
  label,
  value,
  sub,
  highlight = false,
  delay,
}: MetricCardProps) {
  return (
    <div
      className={cn(
        'animate-fade-in-up',
        highlight ? 'metric-card-primary' : 'metric-card'
      )}
      style={{ animationDelay: `${delay ?? 0}ms` }}
    >
      <div className="flex items-center gap-2">
        <Icon
          className={cn(
            'h-4 w-4',
            highlight ? 'text-white' : 'text-solar-600'
          )}
        />
        <span
          className={cn(
            'text-xs font-medium',
            highlight ? 'text-white/90' : 'text-ink-500'
          )}
        >
          {label}
        </span>
      </div>
      <div
        className={cn(
          'text-2xl font-bold leading-tight',
          highlight ? 'text-white' : 'text-ink-900'
        )}
      >
        {value}
      </div>
      {sub && (
        <div
          className={cn(
            'text-xs',
            highlight ? 'text-white/70' : 'text-ink-400'
          )}
        >
          {sub}
        </div>
      )}
    </div>
  );
}
