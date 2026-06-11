import { useState, useEffect } from 'react';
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
  const [displayValue, setDisplayValue] = useState<string>(
    Number.isFinite(value) ? String(value) : '',
  );

  useEffect(() => {
    setDisplayValue(Number.isFinite(value) ? String(value) : '');
  }, [value]);

  const clamp = (n: number) => Math.min(Math.max(n, min), max);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    setDisplayValue(raw);

    if (raw === '' || raw === '-' || raw === '.') {
      return;
    }

    const num = Number(raw);
    if (!isNaN(num) && isFinite(num) && num !== value) {
      onChange(num);
    }
  };

  const handleInputBlur = () => {
    const raw = displayValue.trim();

    if (raw === '' || raw === '-' || raw === '.') {
      setDisplayValue(Number.isFinite(value) ? String(value) : '');
      return;
    }

    const num = Number(raw);
    if (!isNaN(num) && isFinite(num)) {
      const clamped = clamp(num);
      if (clamped !== value) {
        onChange(clamped);
      }
      setDisplayValue(String(clamped));
    } else {
      setDisplayValue(Number.isFinite(value) ? String(value) : '');
    }
  };

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const num = Number(e.target.value);
    const clamped = clamp(num);
    if (clamped !== value) {
      onChange(clamped);
    }
  };

  const hasError = !!error;
  const clampedValue = Number.isFinite(value) ? clamp(value) : min;

  return (
    <div className="input-group">
      <div className="flex items-center justify-between">
        <label className="input-label">{label}</label>
        {hasError && <span className="input-error-msg">{error}</span>}
      </div>

      <div className="input-wrap">
        <input
          type="text"
          inputMode="decimal"
          value={displayValue}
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
        value={clampedValue}
        onChange={handleSliderChange}
        className="w-full h-2 cursor-pointer appearance-none rounded-full bg-ink-100 accent-solar-600"
      />
    </div>
  );
}

export default NumberInput;
