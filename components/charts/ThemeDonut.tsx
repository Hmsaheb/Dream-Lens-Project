// Pure-SVG donut of theme distribution.

export default function ThemeDonut({
  segments,
  centerTop,
  centerBottom,
}: {
  segments: { key: string; pct: number; color: string }[];
  centerTop: string;
  centerBottom: string;
}) {
  const size = 180;
  const r = 70;
  const cx = size / 2;
  const cy = size / 2;
  const circ = 2 * Math.PI * r;

  let offset = 0;
  const arcs = segments.map((s) => {
    const len = (s.pct / 100) * circ;
    const arc = { ...s, dash: `${len} ${circ - len}`, dashOffset: -offset };
    offset += len;
    return arc;
  });

  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="h-[160px] w-[160px] shrink-0" role="img" aria-label="Theme distribution">
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="16" />
      {arcs.map((a) => (
        <circle
          key={a.key}
          cx={cx}
          cy={cy}
          r={r}
          fill="none"
          stroke={a.color}
          strokeWidth="16"
          strokeDasharray={a.dash}
          strokeDashoffset={a.dashOffset}
          transform={`rotate(-90 ${cx} ${cy})`}
          strokeLinecap="butt"
        />
      ))}
      <text x={cx} y={cy - 4} textAnchor="middle" className="fill-[var(--color-ink)]" fontSize="26" fontWeight="700">
        {centerTop}
      </text>
      <text x={cx} y={cy + 16} textAnchor="middle" className="fill-[var(--color-muted)]" fontSize="10" letterSpacing="1.5">
        {centerBottom}
      </text>
    </svg>
  );
}
