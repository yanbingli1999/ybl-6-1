import { useEffect, useRef, useState } from 'react';

export function useCountUp(
  value: number,
  duration = 600,
  digits = 0,
): number {
  const [display, setDisplay] = useState(value);
  const fromRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const startTimeRef = useRef<number | null>(null);

  useEffect(() => {
    const to = value;

    if (!isFinite(to) || fromRef.current === null) {
      setDisplay(to);
      fromRef.current = to;
      return;
    }

    const from = fromRef.current;

    if (from === to) {
      return;
    }

    startTimeRef.current = null;

    const step = (ts: number) => {
      if (startTimeRef.current === null) startTimeRef.current = ts;
      const elapsed = ts - startTimeRef.current;
      const t = Math.min(1, elapsed / duration);
      const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      const current = from + (to - from) * ease;
      setDisplay(Number(current.toFixed(digits)));
      if (t < 1) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        fromRef.current = to;
      }
    };

    rafRef.current = requestAnimationFrame(step);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [value, duration, digits]);

  return display;
}
