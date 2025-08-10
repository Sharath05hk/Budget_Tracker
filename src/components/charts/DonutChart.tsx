import { useMemo } from 'react';

type Segment = { label: string; value: number; color: string };
export default function DonutChart({ data, size = 200, thickness = 24, totalLabel }: {
  data: Segment[];
  size?: number;
  thickness?: number;
  totalLabel?: string;
}) {
  const total = useMemo(() => data.reduce((a, b) => a + b.value, 0), [data]);
  const radius = size / 2 - thickness / 2;
  const circumference = 2 * Math.PI * radius;

  let offset = 0;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label="Spend by category">
      <g transform={`translate(${size/2} ${size/2}) rotate(-90)`}>
        {data.map((seg, i) => {
          const len = total === 0 ? 0 : (seg.value / total) * circumference;
          const dash = `${len} ${circumference - len}`;
          const el = (
            <circle
              key={i}
              r={radius}
              cx="0"
              cy="0"
              fill="none"
              stroke={seg.color}
              strokeWidth={thickness}
              strokeDasharray={dash}
              strokeDashoffset={-offset}
              strokeLinecap="butt"
              opacity={total === 0 ? 0.15 : 0.95}
            />
          );
          offset += len;
          return el;
        })}
        <circle r={radius} cx="0" cy="0" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={thickness} opacity={total === 0 ? 1 : 0} />
      </g>
      <text x="50%" y="50%" dominantBaseline="middle" textAnchor="middle" style={{ fontWeight: 800 }}>
        {totalLabel ?? ''}
      </text>
    </svg>
  );
}