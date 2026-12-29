'use client';

import { useEffect, useState } from 'react';

const duration = 1200;
const numberFormat = new Intl.NumberFormat('en-IN');

export function useMetricProgress(animationKey: string, enabled: boolean) {
  const [animation, setAnimation] = useState({ key: animationKey, progress: 0 });

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame: number | undefined;

    const finish = () => {
      if (frame !== undefined) window.cancelAnimationFrame(frame);
      setAnimation({ key: animationKey, progress: 1 });
    };

    if (!enabled || motion.matches) {
      finish();
      return;
    }

    const start = window.performance.now();
    const animate = (now: number) => {
      const elapsed = Math.max(0, Math.min(1, (now - start) / duration));
      setAnimation({ key: animationKey, progress: 1 - (1 - elapsed) ** 3 });

      if (elapsed < 1) frame = window.requestAnimationFrame(animate);
    };

    const handleMotionChange = () => {
      if (motion.matches) finish();
    };

    frame = window.requestAnimationFrame(animate);
    motion.addEventListener('change', handleMotionChange);

    return () => {
      if (frame !== undefined) window.cancelAnimationFrame(frame);
      motion.removeEventListener('change', handleMotionChange);
    };
  }, [animationKey, enabled]);

  if (!enabled) return 1;
  return animation.key === animationKey ? animation.progress : 0;
}

export function interpolateMetric(value: number, progress: number) {
  if (!Number.isFinite(value) || progress === 1) return value;

  const fraction = numberFormat.formatToParts(value).find(({ type }) => type === 'fraction');
  const factor = 10 ** (fraction?.value.length ?? 0);
  return Math.round(value * progress * factor) / factor;
}

export function MetricValue({ value, current, suffix = '' }: {
  value: number;
  current: number;
  suffix?: string;
}) {
  const formatted = `${numberFormat.format(value)}${suffix}`;

  return (
    <>
      <span className="sr-only">{formatted}</span>
      <span aria-hidden="true" className="inline-grid max-w-full">
        <span className="invisible col-start-1 row-start-1 min-w-0">{formatted}</span>
        <span className="col-start-1 row-start-1 min-w-0">{numberFormat.format(current)}{suffix}</span>
      </span>
    </>
  );
}
