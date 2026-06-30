"use client";

import { useMemo, useState } from "react";
import TopBar from "@/components/TopBar";
import LensChips from "@/components/LensChips";
import PerspectiveCard from "@/components/PerspectiveCard";
import {
  LENSES,
  interpretDream,
  isArabic,
  type Interpretation,
  type LensId,
} from "@/lib/interpretations";

type Phase = "compose" | "loading" | "results";

// Stand-in for the signed-in user (notes: first name shown top-right).
const USER = { firstName: "Sara" };

const todayLabel = () =>
  new Date().toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

export default function Page() {
  const [phase, setPhase] = useState<Phase>("compose");
  const [title, setTitle] = useState("Flying over a blue sea");
  const [dream, setDream] = useState(
    "I was flying high above a wide blue sea, then fell slowly and landed softly without fear…",
  );
  const [selected, setSelected] = useState<Set<LensId>>(new Set()); // empty = all four
  const [results, setResults] = useState<Interpretation[]>([]);
  const [saved, setSaved] = useState(false);

  const rtl = isArabic(dream) || isArabic(title);
  const canInterpret = dream.trim().length > 0;

  const activeLenses: LensId[] = useMemo(
    () => (selected.size === 0 ? LENSES.map((l) => l.id) : Array.from(selected)),
    [selected],
  );

  const visibleResults = useMemo(
    () =>
      selected.size === 0
        ? results
        : results.filter((r) => selected.has(r.lens)),
    [results, selected],
  );

  async function handleInterpret() {
    if (!canInterpret) return;
    setSaved(false);
    setPhase("loading");
    const out = await interpretDream({ title, dream, lenses: activeLenses });
    setResults(out);
    setPhase("results");
  }

  function editDream() {
    setPhase("compose");
  }

  return (
    <main className="min-h-screen">
      <TopBar firstName={USER.firstName} />

      <div className="mx-auto max-w-[760px] px-5 pb-24 pt-7">
        <div className="mb-1 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--color-muted)]">
          Today’s Dream · {todayLabel()}
        </div>
        <h1 className="mb-6 font-[family-name:var(--font-hand)] text-[34px] font-bold leading-none text-[var(--color-indigo)]">
          What is your Dream for Today?
        </h1>

        {phase === "compose" ? (
          <ComposeCard
            title={title}
            dream={dream}
            rtl={rtl}
            selected={selected}
            canInterpret={canInterpret}
            onTitle={setTitle}
            onDream={setDream}
            onSelect={setSelected}
            onInterpret={handleInterpret}
          />
        ) : (
          <DreamHeader title={title} dream={dream} rtl={rtl} onEdit={editDream} />
        )}

        {phase === "loading" && <LoadingPanel count={activeLenses.length} />}

        {phase === "results" && (
          <section className="mt-5">
            <div className="mb-3 flex items-center justify-between gap-3">
              <span className="text-[10px] font-semibold uppercase tracking-wide text-[var(--color-muted)]">
                {visibleResults.length}{" "}
                {visibleResults.length === 1 ? "perspective" : "perspectives"}
              </span>
              <LensChips selected={selected} onChange={setSelected} compact />
            </div>

            <div className="flex flex-col gap-3">
              {visibleResults.map((r, i) => (
                <PerspectiveCard key={r.lens} result={r} index={i} />
              ))}
            </div>

            <SaveRow saved={saved} onSave={() => setSaved(true)} />
          </section>
        )}
      </div>
    </main>
  );
}

/* ----------------------------- compose state ----------------------------- */

function ComposeCard({
  title,
  dream,
  rtl,
  selected,
  canInterpret,
  onTitle,
  onDream,
  onSelect,
  onInterpret,
}: {
  title: string;
  dream: string;
  rtl: boolean;
  selected: Set<LensId>;
  canInterpret: boolean;
  onTitle: (v: string) => void;
  onDream: (v: string) => void;
  onSelect: (s: Set<LensId>) => void;
  onInterpret: () => void;
}) {
  return (
    <div className="dl-rise flex flex-col gap-4 rounded-3xl border border-[var(--color-line)] bg-[var(--color-card)] p-5 shadow-[0_10px_40px_-12px_rgba(67,56,202,0.16)]">
      <input
        value={title}
        onChange={(e) => onTitle(e.target.value)}
        dir={rtl ? "rtl" : "ltr"}
        placeholder="Give your dream a title…"
        className="w-full bg-transparent font-[family-name:var(--font-serif)] text-[18px] font-semibold text-[var(--color-ink)] outline-none placeholder:text-[var(--color-muted)]"
      />
      <textarea
        value={dream}
        onChange={(e) => onDream(e.target.value)}
        dir={rtl ? "rtl" : "ltr"}
        rows={4}
        placeholder="Describe your dream… (English or العربية)"
        className="min-h-[96px] w-full resize-y rounded-xl border border-[var(--color-line-soft)] bg-[var(--color-tint)] p-3 text-[13px] leading-relaxed text-[var(--color-ink-soft)] outline-none focus:border-[var(--color-indigo)]/40"
      />

      <div className="flex flex-col gap-2">
        <span className="text-[10px] font-semibold uppercase tracking-wide text-[var(--color-muted)]">
          Interpret with
        </span>
        <LensChips selected={selected} onChange={onSelect} />
      </div>

      <button
        type="button"
        onClick={onInterpret}
        disabled={!canInterpret}
        className="rounded-xl bg-[var(--color-indigo)] px-4 py-3 text-center text-sm font-semibold text-white transition-opacity hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-40"
      >
        ✦ Interpret my dream
      </button>
    </div>
  );
}

/* ----------------------- collapsed dream header -------------------------- */

function DreamHeader({
  title,
  dream,
  rtl,
  onEdit,
}: {
  title: string;
  dream: string;
  rtl: boolean;
  onEdit: () => void;
}) {
  return (
    <div className="overflow-hidden rounded-3xl border border-[var(--color-line)] bg-[var(--color-card)] shadow-[0_8px_30px_-12px_rgba(67,56,202,0.12)]">
      <div className="flex items-center justify-between gap-3 border-b border-[var(--color-line-soft)] bg-[var(--color-tint)] px-4 py-3">
        <span className="truncate font-[family-name:var(--font-serif)] text-[15px] font-semibold text-[var(--color-ink)]">
          {title || "Your dream"}
        </span>
        <button
          type="button"
          onClick={onEdit}
          className="shrink-0 text-[11px] font-medium text-[var(--color-indigo)] hover:underline"
        >
          Edit dream
        </button>
      </div>
      <p
        dir={rtl ? "rtl" : "ltr"}
        className="px-4 py-3 text-[12.5px] leading-relaxed text-[var(--color-ink-soft)]"
      >
        {dream}
      </p>
    </div>
  );
}

/* ------------------------------ loading ---------------------------------- */

function LoadingPanel({ count }: { count: number }) {
  return (
    <div className="dl-rise mt-5 flex flex-col items-center gap-3 rounded-3xl border border-[var(--color-line)] bg-[var(--color-card)] px-4 py-9 shadow-[0_8px_30px_-12px_rgba(67,56,202,0.12)]">
      <span className="dl-spin h-9 w-9 rounded-full border-[3px] border-[var(--color-line-soft)] border-t-[var(--color-indigo)]" />
      <p className="text-[13px] text-[var(--color-ink-soft)]">
        Reading your dream across {count}{" "}
        {count === 1 ? "tradition" : "traditions"}…
      </p>
    </div>
  );
}

/* ------------------------------ save row --------------------------------- */

function SaveRow({ saved, onSave }: { saved: boolean; onSave: () => void }) {
  return (
    <div className="mt-5 flex items-center justify-between gap-3 rounded-2xl bg-[var(--color-chip)] px-4 py-3">
      <span className="text-[13px] text-[var(--color-ink-soft)]">
        {saved
          ? "Saved to your journal for today."
          : "Keep this reading with today’s dream?"}
      </span>
      <button
        type="button"
        onClick={onSave}
        disabled={saved}
        className="rounded-lg border border-[var(--color-indigo)]/30 bg-[var(--color-card)] px-3 py-1.5 text-[12px] font-medium text-[var(--color-indigo)] transition-colors hover:opacity-80 disabled:opacity-50"
      >
        {saved ? "✓ Saved" : "Save to journal"}
      </button>
    </div>
  );
}
