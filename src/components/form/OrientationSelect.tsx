import { Orientation, ORIENTATION_LABELS } from '../../../shared/types';
import { cn } from '../../lib/utils';

export interface OrientationSelectProps {
  value: Orientation;
  onChange: (o: Orientation) => void;
  label?: string;
  error?: string;
}

const ORIENTATION_ORDER: Orientation[] = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];

export function OrientationSelect({
  value,
  onChange,
  label = '屋顶朝向',
  error,
}: OrientationSelectProps) {
  const hasError = !!error;

  return (
    <div className="input-group">
      <div className="flex items-center justify-between">
        <label className="input-label">{label}</label>
        {hasError ? (
          <span className="input-error-msg">{error}</span>
        ) : (
          <span className="text-sm font-medium text-solar-700">
            {ORIENTATION_LABELS[value]}
          </span>
        )}
      </div>

      <div className="grid grid-cols-4 gap-2">
        {ORIENTATION_ORDER.map((dir) => {
          const selected = dir === value;
          return (
            <button
              key={dir}
              type="button"
              onClick={() => onChange(dir)}
              className={cn(
                'flex flex-col items-center justify-center gap-0.5 rounded-xl border px-2 py-2.5',
                'text-sm font-medium transition-all duration-200',
                'focus:outline-none focus-visible:ring-2 focus-visible:ring-solar-500 focus-visible:ring-offset-2',
                selected
                  ? 'bg-solar-gradient text-white border-transparent shadow-gradient-border -translate-y-0.5'
                  : hasError
                    ? 'bg-white border-rose-300 text-ink-700 hover:border-rose-400 hover:bg-rose-50'
                    : 'bg-white border-ink-200 text-ink-700 hover:border-solar-400 hover:text-solar-700 hover:bg-solar-50'
              )}
            >
              <span className={cn('text-xs leading-none', selected ? 'text-white/70' : 'text-ink-400')}>
                {dir}
              </span>
              <span className="leading-tight">{ORIENTATION_LABELS[dir]}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default OrientationSelect;
