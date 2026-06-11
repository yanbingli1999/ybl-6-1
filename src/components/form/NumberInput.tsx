import { cn } from '../../lib/utils';

export interface NumberInputProps {
  label: string;
  value: number;
  onChange: (n: number) => void;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  error?: string;
}

export function NumberInput({
  label,
  value,
  onChange,
  min,
  max,
  step = 1,
  unit,
  error,
}: NumberInputProps) {
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    if (raw === '' || raw === '-') {
      onChange(0);
      return;
    }
    const num = Number(raw);
    if (!isNaN(num)) {
      onChange(num);
    }
  };

  const handleInputBlur = () => {
    const clamped = Math.min(Math.max(value, min), max);
    if (clamped !== value) {
      onChange(clamped);
    }
  };

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange(Number(e.target.value));
  };

  const hasError = !!error;

  return (
    <div className="input-group">
      <div className="flex items-center justify-between">
        <label className="input-label">{label}</label>
        {hasError && <span className="input-error-msg">{error}</span>}
      </div>

      <div className="input-wrap">
        <input
          type="number"
          value={Number.isFinite(value) ? value : ''}
          min={min}
          max={max}
          step={step}
          onChange={handleInputChange}
          onBlur={handleInputBlur}
          className={cn('input-base', unit && 'pr-10', hasError && 'input-error')}
        />
        {unit && <span className="input-suffix">{unit}</span>}
      </div>

      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={Math.min(Math.max(value, min), max)}
        onChange={handleSliderChange}
        className="w-full h-2 cursor-pointer appearance-none rounded-full bg-ink-100 accent-solar-600"
      />
    </div>
  );
}

export default NumberInput;
