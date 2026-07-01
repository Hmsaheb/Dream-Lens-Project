import Link from "next/link";
import { redirect } from "next/navigation";
import TopBar from "@/components/TopBar";
import ResonanceChart from "@/components/charts/ResonanceChart";
import ThemeDonut from "@/components/charts/ThemeDonut";
import { createClient } from "@/lib/supabase/server";
import { firstNameFromProfile } from "@/lib/user";
import {
  coreSymbols,
  themeDistribution,
  resonanceSeries,
  narrativeSummary,
  summaryPrompt,
  type DreamRow,
} from "@/lib/insights";
import { callAI } from "@/lib/openrouter";

const cardClass =
  "rounded-3xl border border-[var(--color-line)] bg-[var(--color-card)] p-5 shadow-[0_8px_30px_-16px_rgba(0,0,0,0.6)]";
const labelClass = "text-[11px] font-semibold uppercase tracking-wide text-[var(--color-muted)]";

export default async function InsightsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const [{ data: profile }, { data: dreamsData }] = await Promise.all([
    supabase.from("profiles").select("full_name").eq("id", user.id).single(),
    supabase
      .from("dreams")
      .select("dream_date, title, body, emotions")
      .order("dream_date", { ascending: false })
      .limit(60),
  ]);

  const firstName = firstNameFromProfile(profile?.full_name, user.email);
  const dreams = (dreamsData ?? []) as DreamRow[];

  const symbols = coreSymbols(dreams);
  const themes = themeDistribution(dreams);
  const series = resonanceSeries(dreams);
  const summary = narrativeSummary(dreams);

  // Upgrade the summary paragraph to a live AI narrative when available.
  let aiSummary = false;
  if (dreams.length > 0) {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (session?.access_token) {
      const { system, user: userPrompt } = summaryPrompt(dreams);
      const ai = await callAI({
        system,
        user: userPrompt,
        accessToken: session.access_token,
        maxTokens: 260,
      });
      if (ai) {
        summary.text = ai;
        aiSummary = true;
      }
    }
  }

  return (
    <main className="min-h-dvh">
      <TopBar firstName={firstName} active="insights" />

      <div className="mx-auto max-w-[1000px] px-4 pb-safe pt-7 sm:px-6">
        <div className="mb-1 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--color-teal)]">
          Insights
        </div>
        <div className="mb-6 flex items-end justify-between gap-3">
          <div>
            <h1 className="font-[family-name:var(--font-serif)] text-[34px] font-bold leading-tight text-[var(--color-ink)]">
              Deep Subconscious
            </h1>
            <p className="mt-1 max-w-[520px] text-[13.5px] text-[var(--color-ink-soft)]">
              Patterns across your recent dreams — the recurring symbols, feelings,
              and themes of your dream life.
            </p>
          </div>
          <span className="hidden shrink-0 rounded-xl border border-[var(--color-line)] px-3 py-1.5 text-[12px] text-[var(--color-ink-soft)] sm:inline">
            Last {dreams.length} {dreams.length === 1 ? "dream" : "dreams"}
          </span>
        </div>

        {dreams.length === 0 ? (
          <div className={`${cardClass} text-center`}>
            <p className="text-[15px] text-[var(--color-ink-soft)]">
              No dreams yet — your insights appear here once you save a few.
            </p>
            <Link
              href="/today"
              className="mt-4 inline-block rounded-xl bg-[var(--color-indigo)] px-4 py-2.5 text-sm font-semibold text-[var(--color-on-primary)] transition-opacity hover:opacity-90"
            >
              ✦ Interpret your first dream
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            {/* Emotional resonance — spans 2 cols */}
            <section className={`${cardClass} lg:col-span-2`}>
              <h2 className="text-[15px] font-semibold text-[var(--color-ink)]">
                Emotional Resonance
              </h2>
              <p className={`mb-2 ${labelClass}`}>Feeling intensity across your dreams</p>
              <ResonanceChart points={series} />
            </section>

            {/* Core symbols */}
            <section className={cardClass}>
              <h2 className="text-[15px] font-semibold text-[var(--color-ink)]">
                Core Symbols
              </h2>
              <p className={`mb-3 ${labelClass}`}>Frequently appearing</p>
              {symbols.length === 0 ? (
                <p className="text-[13px] text-[var(--color-muted)]">
                  No recurring symbols detected yet.
                </p>
              ) : (
                <div className="flex flex-col gap-2">
                  {symbols.map((s) => (
                    <div
                      key={s.label}
                      className="flex items-center justify-between rounded-xl border border-[var(--color-line-soft)] bg-[var(--color-card-2)] px-3 py-2"
                    >
                      <span className="text-[13px] text-[var(--color-ink)]">{s.label}</span>
                      <span className="text-[12px] font-semibold text-[var(--color-teal)]">
                        {s.count}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Theme distribution */}
            <section className={cardClass}>
              <h2 className="text-[15px] font-semibold text-[var(--color-ink)]">
                Theme Distribution
              </h2>
              <p className={`mb-3 ${labelClass}`}>Narrative structures</p>
              <div className="flex items-center gap-4">
                <ThemeDonut
                  segments={themes}
                  centerTop={String(dreams.length)}
                  centerBottom="DREAMS"
                />
                <div className="flex min-w-0 flex-1 flex-col gap-2">
                  {themes.map((t) => (
                    <div key={t.key} className="flex items-center gap-2">
                      <span
                        aria-hidden
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ background: t.color }}
                      />
                      <span className="flex-1 truncate text-[12.5px] text-[var(--color-ink-soft)]">
                        {t.key}
                      </span>
                      <span className="text-[12.5px] font-semibold text-[var(--color-ink)]">
                        {t.pct}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* AI summary — spans 2 cols */}
            <section
              className={`${cardClass} lg:col-span-2`}
              style={{
                background:
                  "linear-gradient(135deg, rgba(45,212,191,0.08), rgba(139,92,246,0.08))",
              }}
            >
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-chip)] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-[var(--color-teal)]">
                ✦ AI interpretation
              </span>
              <h2 className="mt-3 font-[family-name:var(--font-serif)] text-[24px] font-bold text-[var(--color-ink)]">
                {summary.title}
              </h2>
              <p className="mt-2 text-[14px] leading-relaxed text-[var(--color-ink-soft)]">
                {summary.text}
              </p>
              <p className="mt-3 text-[11px] text-[var(--color-muted)]">
                {aiSummary
                  ? "Generated by AI from your saved dreams."
                  : "Computed from your saved dreams (add an OpenRouter key for a live AI narrative)."}
              </p>
            </section>
          </div>
        )}
      </div>
    </main>
  );
}
