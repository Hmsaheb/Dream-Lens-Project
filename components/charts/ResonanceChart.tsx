// Pure-SVG area/line chart of feeling intensity across recent dreams.

export default function ResonanceChart({
  points,
  max = 5,
}: {
  points: { label: string; value: number }[];
  max?: number;
}) {
  const W = 700;
  const H = 240;
  const padX = 24;
  const padTop = 20;
  const padBottom = 34;
  const innerW = W - padX * 2;
  const innerH = H - padTop - padBottom;

  if (points.length < 2) {
    return (
      <div className="flex h-[200px] items-center justify-center text-[13px] text-[var(--color-muted)]">
        Log a few dreams with emotions to see your resonance over time.
      </div>
    );
  }

  const x = (i: number) => padX + (i / (points.length - 1)) * innerW;
  const y = (v: number) => padTop + innerH - (v / max) * innerH;

  const linePath = points
    .map((p, i) => `${i === 0 ? "M" : "L"} ${x(i).toFixed(1)} ${y(p.value).toFixed(1)}`)
    .join(" ");
  const areaPath =
    `M ${x(0).toFixed(1)} ${(padTop + innerH).toFixed(1)} ` +
    points.map((p, i) => `L ${x(i).toFixed(1)} ${y(p.value).toFixed(1)}`).join(" ") +
    ` L ${x(points.length - 1).toFixed(1)} ${(padTop + innerH).toFixed(1)} Z`;

  const ticks = Array.from(
    new Set([0, Math.floor((points.length - 1) / 2), points.length - 1]),
  );

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Emotional resonance over time">
      <defs>
        <linearGradient id="resFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2dd4bf" stopOpacity="0.35" />
          <stop offset="1" stopColor="#2dd4bf" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* gridlines */}
      {[0, 0.5, 1].map((g) => (
        <line
          key={g}
          x1={padX}
          x2={W - padX}
          y1={padTop + innerH * g}
          y2={padTop + innerH * g}
          stroke="rgba(255,255,255,0.06)"
          strokeWidth="1"
        />
      ))}

      <path d={areaPath} fill="url(#resFill)" />
      <path d={linePath} fill="none" stroke="#2dd4bf" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />

      {points.map((p, i) => (
        <circle key={i} cx={x(i)} cy={y(p.value)} r="3" fill="#2dd4bf" />
      ))}

      {ticks.map((i) => (
        <text
          key={i}
          x={x(i)}
          y={H - 12}
          textAnchor={i === 0 ? "start" : i === points.length - 1 ? "end" : "middle"}
          className="fill-[var(--color-muted)]"
          fontSize="11"
        >
          {points[i].label.slice(5)}
        </text>
      ))}
    </svg>
  );
}
