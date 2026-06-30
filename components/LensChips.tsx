"use client";

import { LENSES, type LensId } from "@/lib/interpretations";

interface Props {
  /** currently selected lenses; empty set is treated as "all four" */
  selected: Set<LensId>;
  onChange: (next: Set<LensId>) => void;
  /** show a compact row (used in the results header) */
  compact?: boolean;
}

const ALL_SELECTED = (s: Set<LensId>) => s.size === 0 || s.size === LENSES.length;

export default function LensChips({ selected, onChange, compact }: Props) {
  const allActive = ALL_SELECTED(selected);

  const toggle = (id: LensId) => {
    const next = new Set(allActive ? [] : selected);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    // if everything ends up selected, normalise back to "all"
    if (next.size === LENSES.length) next.clear();
    onChange(next);
  };

  const base =
    "rounded-full border transition-colors select-none cursor-pointer " +
    (compact ? "px-2.5 py-1 text-[11px]" : "px-3 py-1.5 text-xs");

  const on = "bg-[var(--color-indigo)] text-white border-transparent";
  const off =
    "bg-[var(--color-card)] text-[var(--color-ink-soft)] border-[var(--color-line)] hover:border-[var(--color-indigo)]/50";

  return (
    <div className="flex flex-wrap gap-2">
      <button
        type="button"
        onClick={() => onChange(new Set())}
        className={`${base} ${allActive ? on : off}`}
        aria-pressed={allActive}
      >
        All four
      </button>
      {LENSES.map((lens) => {
        const active = !allActive && selected.has(lens.id);
        return (
          <button
            key={lens.id}
            type="button"
            onClick={() => toggle(lens.id)}
            className={`${base} ${active ? on : off}`}
            aria-pressed={active}
          >
            {lens.name}
          </button>
        );
      })}
    </div>
  );
}
