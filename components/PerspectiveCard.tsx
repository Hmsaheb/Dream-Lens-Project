import { lensById, type Interpretation } from "@/lib/interpretations";

export default function PerspectiveCard({
  result,
  index = 0,
}: {
  result: Interpretation;
  index?: number;
}) {
  const lens = lensById(result.tradition)!;

  return (
    <article
      className="dl-rise rounded-2xl border border-[var(--color-line-soft)] bg-[var(--color-card-2)] p-4"
      style={{ animationDelay: `${index * 90}ms` }}
    >
      <div className="flex items-center gap-2.5">
        <span
          aria-hidden
          className="h-6 w-6 rounded-md"
          style={{ background: lens.swatch }}
        />
        <h3 className="font-[family-name:var(--font-serif)] text-[15px] font-semibold text-[var(--color-ink)]">
          {result.heading}
        </h3>
      </div>

      <p className="mt-3 whitespace-pre-line text-[13.5px] leading-relaxed text-[var(--color-ink-soft)]">
        {result.content}
      </p>

      {result.symbols.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {result.symbols.map((s) => (
            <span
              key={s}
              className="rounded-full bg-[var(--color-chip)] px-2.5 py-0.5 text-[11px] text-[var(--color-indigo-soft)]"
            >
              {s}
            </span>
          ))}
        </div>
      )}
    </article>
  );
}
