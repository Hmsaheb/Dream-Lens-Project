"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import PerspectiveCard from "@/components/PerspectiveCard";
import { saveDream } from "@/lib/dream-actions";
import {
  LENSES,
  isArabic,
  type Interpretation,
  type LensId,
} from "@/lib/interpretations";
import { EMOTIONS } from "@/lib/emotions";

type Phase = "compose" | "loading" | "results";

export default function InterpretFlow({ today }: { today: string }) {
  const [phase, setPhase] = useState<Phase>("compose");
  const [title, setTitle] = useState("");
  const [dream, setDream] = useState("");
  const [dreamDate, setDreamDate] = useState(today);
  const [emotions, setEmotions] = useState<string[]>([]);
  const [traditions, setTraditions] = useState<LensId[]>([]);
  const [results, setResults] = useState<Interpretation[]>([]);
  const [error, setError] = useState<string | null>(null);

  const [saved, setSaved] = useState(false);
  const [saving, startSaving] = useTransition();

  const rtl = isArabic(dream) || isArabic(title);
  const canInterpret = dream.trim().length > 0 && traditions.length > 0;

  async function handleInterpret() {
    if (!canInterpret) return;
    setError(null);
    setSaved(false);
    setResults([]);
    setPhase("loading");

    // Interpret each chosen tradition in parallel.
    const settled = await Promise.allSettled(
      traditions.map(async (tradition) => {
        const res = await fetch("/api/interpret", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title, dream, tradition }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error ?? "Could not interpret the dream.");
        return data as Interpretation;
      }),
    );

    const ok = settled
      .filter(
        (s): s is PromiseFulfilledResult<Interpretation> => s.status === "fulfilled",
      )
      .map((s) => s.value);

    if (ok.length === 0) {
      const rejected = settled.find((s) => s.status === "rejected") as
        | PromiseRejectedResult
        | undefined;
      setError(
        rejected?.reason instanceof Error
          ? rejected.reason.message
          : "Could not interpret the dream.",
      );
      setPhase("compose");
      return;
    }

    // preserve the order the user selected them in
    const ordered = traditions
      .map((t) => ok.find((r) => r.tradition === t))
      .filter((r): r is Interpretation => Boolean(r));
    setResults(ordered);
    setError(
      ok.length < traditions.length
        ? "Some readings couldn’t be generated just now (the free model may be busy) — you can retry."
        : null,
    );
    setPhase("results");
  }

  function handleSave() {
    if (results.length === 0 || saved) return;
    startSaving(async () => {
      const res = await saveDream({
        dreamDate,
        title,
        body: dream,
        emotions,
        interpretations: results.map((r) => ({
          tradition: r.tradition,
          content: r.content,
          model: r.model ?? null,
        })),
      });
      if (res.ok) setSaved(true);
      else setError(res.error);
    });
  }

  function interpretAnother() {
    setPhase("compose");
    setResults([]);
    setSaved(false);
    setError(null);
  }

  return (
    <div className="mx-auto max-w-[760px] px-4 pb-safe pt-7 sm:px-5">
      <div className="mb-1 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--color-muted)]">
        Dream entry
      </div>
      <h1 className="mb-6 font-[family-name:var(--font-serif)] text-[34px] font-bold leading-tight text-[var(--color-ink)]">
        What is your Dream for Today?
      </h1>

      {phase === "compose" ? (
        <div className="dl-rise flex flex-col gap-4 rounded-3xl border border-[var(--color-line)] bg-[var(--color-card)] p-5 shadow-[0_10px_40px_-12px_rgba(67,56,202,0.16)]">
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              dir={rtl ? "rtl" : "ltr"}
              placeholder="Give your dream a title…"
              className="min-w-0 flex-1 bg-transparent font-[family-name:var(--font-serif)] text-[18px] font-semibold text-[var(--color-ink)] outline-none placeholder:text-[var(--color-muted)]"
            />
            <input
              type="date"
              value={dreamDate}
              max={today}
              onChange={(e) => setDreamDate(e.target.value)}
              aria-label="Dream date"
              className="w-fit shrink-0 rounded-lg border border-[var(--color-line)] bg-[var(--color-tint)] px-2.5 py-1.5 text-[12px] text-[var(--color-ink-soft)] outline-none focus:border-[var(--color-indigo)]/50"
            />
          </div>

          <textarea
            value={dream}
            onChange={(e) => setDream(e.target.value)}
            dir={rtl ? "rtl" : "ltr"}
            rows={4}
            placeholder="Describe your dream… (English or العربية)"
            className="min-h-[110px] w-full resize-y rounded-xl border border-[var(--color-line-soft)] bg-[var(--color-tint)] p-3 text-[13.5px] leading-relaxed text-[var(--color-ink-soft)] outline-none focus:border-[var(--color-indigo)]/40"
          />

          <div className="flex flex-col gap-2">
            <span className="text-[10px] font-semibold uppercase tracking-wide text-[var(--color-muted)]">
              How did you feel in the dream?
            </span>
            <EmotionSelect value={emotions} onChange={setEmotions} />
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-[10px] font-semibold uppercase tracking-wide text-[var(--color-muted)]">
              Choose how to read it — pick one or more
            </span>
            <MethodSelect value={traditions} onChange={setTraditions} />
          </div>

          {error ? (
            <p className="text-[13px] text-[#fda4af]" role="alert">
              {error}
            </p>
          ) : null}

          <button
            type="button"
            onClick={handleInterpret}
            disabled={!canInterpret}
            className="rounded-xl bg-[var(--color-indigo)] px-4 py-3 text-center text-sm font-semibold text-[var(--color-on-primary)] transition-opacity hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-40"
          >
            ✦ Interpret my dream
          </button>
        </div>
      ) : (
        <DreamHeader
          title={title}
          dream={dream}
          rtl={rtl}
          onEdit={() => setPhase("compose")}
        />
      )}

      {phase === "loading" && (
        <div className="dl-rise mt-5 flex flex-col items-center gap-3 rounded-3xl border border-[var(--color-line)] bg-[var(--color-card)] px-4 py-9 shadow-[0_8px_30px_-12px_rgba(67,56,202,0.12)]">
          <span className="dl-spin h-9 w-9 rounded-full border-[3px] border-[var(--color-line-soft)] border-t-[var(--color-indigo)]" />
          <p className="text-[13px] text-[var(--color-ink-soft)]">
            Reading your dream through {traditions.length}{" "}
            {traditions.length === 1 ? "tradition" : "traditions"}…
          </p>
        </div>
      )}

      {phase === "results" && results.length > 0 && (
        <section className="mt-5">
          <div className="mb-3 text-[10px] font-semibold uppercase tracking-wide text-[var(--color-muted)]">
            {results.length}{" "}
            {results.length === 1 ? "interpretation" : "interpretations"}
          </div>

          {error ? (
            <p className="mb-3 text-[12px] text-[#fda4af]" role="alert">
              {error}
            </p>
          ) : null}

          <div className="flex flex-col gap-3">
            {results.map((r, i) => (
              <PerspectiveCard key={r.tradition} result={r} index={i} />
            ))}
          </div>

          <div className="mt-5 flex items-center justify-between gap-3 rounded-2xl bg-[var(--color-chip)] px-4 py-3">
            <span className="text-[13px] text-[var(--color-ink-soft)]">
              {saved
                ? "Saved to your journal."
                : results.length === 1
                  ? "Keep this dream and reading?"
                  : "Keep this dream and these readings?"}
            </span>
            {saved ? (
              <Link
                href="/journal"
                className="rounded-lg border border-[var(--color-indigo)]/30 bg-[var(--color-card)] px-3 py-1.5 text-[12px] font-medium text-[var(--color-indigo)] transition-opacity hover:opacity-80"
              >
                View journal →
              </Link>
            ) : (
              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className="rounded-lg border border-[var(--color-indigo)]/30 bg-[var(--color-card)] px-3 py-1.5 text-[12px] font-medium text-[var(--color-indigo)] transition-opacity hover:opacity-80 disabled:opacity-50"
              >
                {saving ? "Saving…" : "Save to journal"}
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={interpretAnother}
            className="mt-3 text-[13px] font-medium text-[var(--color-indigo)] hover:underline"
          >
            ‹ Edit dream & re-interpret
          </button>
        </section>
      )}
    </div>
  );
}

/* --------------------------- emotion selector ---------------------------- */

function EmotionSelect({
  value,
  onChange,
}: {
  value: string[];
  onChange: (v: string[]) => void;
}) {
  const toggle = (id: string) => {
    onChange(value.includes(id) ? value.filter((e) => e !== id) : [...value, id]);
  };
  return (
    <div className="flex flex-wrap gap-2">
      {EMOTIONS.map((em) => {
        const active = value.includes(em.id);
        return (
          <button
            key={em.id}
            type="button"
            onClick={() => toggle(em.id)}
            aria-pressed={active}
            title={em.label}
            className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12px] transition-colors ${
              active
                ? "border-[var(--color-teal)] bg-[var(--color-chip)] text-[var(--color-ink)]"
                : "border-[var(--color-line)] bg-[var(--color-card-2)] text-[var(--color-ink-soft)] hover:border-[var(--color-teal)]/50"
            }`}
          >
            <span aria-hidden className="text-[15px] leading-none">
              {em.emoji}
            </span>
            {em.label}
          </button>
        );
      })}
    </div>
  );
}

/* ---------------------------- method selector ---------------------------- */

function MethodSelect({
  value,
  onChange,
}: {
  value: LensId[];
  onChange: (v: LensId[]) => void;
}) {
  const allIds = LENSES.map((l) => l.id);
  const allSelected = value.length === LENSES.length;

  const toggle = (id: LensId) => {
    onChange(value.includes(id) ? value.filter((v) => v !== id) : [...value, id]);
  };

  return (
    <div className="flex flex-col gap-2.5">
      <button
        type="button"
        onClick={() => onChange(allSelected ? [] : allIds)}
        aria-pressed={allSelected}
        className={`self-start rounded-full border px-3 py-1 text-[11px] font-medium transition-colors ${
          allSelected
            ? "border-[var(--color-indigo)] bg-[var(--color-indigo)] text-[var(--color-on-primary)]"
            : "border-[var(--color-line)] text-[var(--color-ink-soft)] hover:border-[var(--color-indigo)]/50"
        }`}
      >
        {allSelected ? "✓ All four" : "Select all four"}
      </button>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {LENSES.map((lens) => {
          const active = value.includes(lens.id);
          return (
            <button
              key={lens.id}
              type="button"
              onClick={() => toggle(lens.id)}
              aria-pressed={active}
              className={`relative flex flex-col items-start gap-1.5 rounded-2xl border p-3 text-left transition-colors ${
                active
                  ? "border-[var(--color-indigo)] bg-[var(--color-chip)]"
                  : "border-[var(--color-line)] bg-[var(--color-card-2)] hover:border-[var(--color-indigo)]/50"
              }`}
            >
              <span
                aria-hidden
                className={`absolute right-2.5 top-2.5 grid h-4 w-4 place-items-center rounded-full text-[9px] ${
                  active
                    ? "bg-[var(--color-indigo)] text-[var(--color-on-primary)]"
                    : "border border-[var(--color-line)] text-transparent"
                }`}
              >
                ✓
              </span>
              <span
                aria-hidden
                className="h-5 w-5 rounded-md"
                style={{ background: lens.swatch }}
              />
              <span className="text-[12.5px] font-semibold text-[var(--color-ink)]">
                {lens.name}
              </span>
              <span className="text-[10px] leading-tight text-[var(--color-muted)]">
                {lens.subtitle}
              </span>
            </button>
          );
        })}
      </div>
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
