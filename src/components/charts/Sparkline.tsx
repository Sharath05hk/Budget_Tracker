import { useId, useMemo } from 'react';

export default function Sparkline({ points, stroke = 'var(--primary)' }: { points: number[]; stroke?: string; }) {
  const id = useId();
  const { d } = useMemo(() => {
    const w = 100, h = 40;
    if (points.length === 0) return { d: '' };
    const min = Math.min(...points), max = Math.max(...points);
    const range = max - min || 1;
    const step = points.length > 1 ? w / (points.length - 1) : w;
    let path = `M 0 ${h - ((points[0] - min) / range) * h}`;
    for (let i = 1; i < points.length; i++) {
      const x = i * step;
      const y = h - ((points[i] - min) / range) * h;
      path += ` L ${x} ${y}`;
    }
    return { d: path };
  }, [points]);

  return (
    <svg viewBox="0 0 100 40" width="100%" height="40" role="img" aria-label="Daily net sparkline">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.6"/>
          <stop offset="100%" stopColor="var(--primary)" stopOpacity="0"/>
        </linearGradient>
      </defs>
      <path d={d} fill="none" stroke={stroke} strokeWidth="2" />
      {d && <path d={`${d} L 100 40 L 0 40 Z`} fill={`url(#${id})`} opacity="0.35" />}
    </svg>
  );
}