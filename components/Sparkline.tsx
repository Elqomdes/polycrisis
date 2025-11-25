"use client";

import { useMemo } from 'react';

export type SparklineProps = {
  values: number[];
  width?: number;
  height?: number;
  stroke?: string;
  strokeWidth?: number;
  fill?: string | null;
  min?: number;
  max?: number;
  ariaLabel?: string;
};

export function Sparkline({
  values,
  width = 280,
  height = 64,
  stroke = '#1d4ed8',
  strokeWidth = 2,
  fill = null,
  min,
  max,
  ariaLabel = 'trend',
}: SparklineProps) {
  const { path, viewBox, areaPath } = useMemo(() => {
    const n = values.length;
    const vbW = Math.max(1, n - 1);
    const vbH = 100;
    const trueMin = min ?? (n ? Math.min(...values) : 0);
    const trueMax = max ?? (n ? Math.max(...values) : 1);
    const lo = Number.isFinite(trueMin) ? trueMin : 0;
    const hi = Number.isFinite(trueMax) && trueMax !== trueMin ? trueMax : lo + 1;
    const scaleX = (i: number) => (i / Math.max(1, n - 1)) * vbW;
    const scaleY = (v: number) => {
      const t = (v - lo) / (hi - lo);
      const clamped = Number.isFinite(t) ? Math.min(1, Math.max(0, t)) : 0;
      return vbH - clamped * vbH;
    };

    let d = '';
    let a = '';
    for (let i = 0; i < n; i++) {
      const x = scaleX(i);
      const y = scaleY(values[i] ?? 0);
      d += i === 0 ? `M ${x},${y}` : ` L ${x},${y}`;
      if (i === 0) {
        a += `M ${x},${vbH} L ${x},${y}`;
      } else if (i === n - 1) {
        a += ` L ${x},${y} L ${x},${vbH} Z`;
      } else {
        a += ` L ${x},${y}`;
      }
    }
    return { path: d || 'M 0,0', viewBox: `0 0 ${vbW} ${vbH}`, areaPath: a };
  }, [values, min, max]);

  return (
    <svg
      width={width}
      height={height}
      viewBox={viewBox}
      role="img"
      aria-label={ariaLabel}
      style={{ display: 'block' }}
    >
      {fill && values.length > 1 ? (
        <path d={areaPath} fill={fill} opacity={0.2} />
      ) : null}
      <path d={path} fill="none" stroke={stroke} strokeWidth={strokeWidth} strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}


