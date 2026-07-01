import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { LENSES } from "@/lib/interpretations";

export default async function LandingPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const signedIn = !!user;

  return (
    <main className="relative min-h-dvh">
      <div className="aurora" aria-hidden />

      {/* nav */}
      <header className="app-header mx-auto flex max-w-[1080px] items-center justify-between px-5 pb-5 sm:px-6">
        <div className="flex items-center gap-2.5">
          <span aria-hidden className="text-[22px] leading-none text-[var(--color-teal)]">
            ☾
          </span>
          <span className="font-[family-name:var(--font-serif)] text-[24px] font-bold leading-none text-[var(--color-ink)]">
            DreamLens
          </span>
        </div>
        <nav className="flex items-center gap-3">
          {signedIn ? (
            <Link
              href="/today"
              className="rounded-xl bg-[var(--color-indigo)] px-4 py-2 text-sm font-semibold text-[var(--color-on-primary)] transition-opacity hover:opacity-90"
            >
              Open app →
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="text-sm font-medium text-[var(--color-ink-soft)] transition-colors hover:text-[var(--color-ink)]"
              >
                Sign in
              </Link>
              <Link
                href="/signup"
                className="rounded-xl bg-[var(--color-indigo)] px-4 py-2 text-sm font-semibold text-[var(--color-on-primary)] transition-opacity hover:opacity-90"
              >
                Get started
              </Link>
            </>
          )}
        </nav>
      </header>

      {/* hero */}
      <section className="mx-auto max-w-[820px] px-6 pb-16 pt-14 text-center sm:pt-24">
        <p className="mb-4 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-teal)]">
          Dream journal · dream interpretation
        </p>
        <h1 className="font-[family-name:var(--font-serif)] text-[46px] font-bold leading-[1.02] text-[var(--color-ink)] sm:text-[64px]">
          Understand your dreams.
        </h1>
        <p className="mx-auto mt-5 max-w-[560px] text-[16px] leading-relaxed text-[var(--color-ink-soft)]">
          Your sanctuary for restful nights and lucid dreams. Write down the dream
          you saw, choose a tradition to read it through, and keep every dream and
          its meaning in a private journal.
        </p>
        <div className="mt-8 flex items-center justify-center gap-3">
          <Link
            href={signedIn ? "/today" : "/signup"}
            className="rounded-xl bg-[var(--color-indigo)] px-6 py-3 text-sm font-semibold text-[var(--color-on-primary)] transition-opacity hover:opacity-90"
          >
            {signedIn ? "Go to today’s dream" : "Start your journal"}
          </Link>
          {!signedIn && (
            <Link
              href="/login"
              className="rounded-xl border border-[var(--color-line)] px-6 py-3 text-sm font-semibold text-[var(--color-ink)] transition-colors hover:border-[var(--color-teal)]/50"
            >
              Sign in
            </Link>
          )}
        </div>
      </section>

      {/* four traditions */}
      <section className="mx-auto max-w-[1080px] px-6 pb-16">
        <h2 className="mb-5 text-center text-[13px] font-semibold uppercase tracking-wide text-[var(--color-muted)]">
          Four ways to read a dream
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {LENSES.map((lens) => (
            <div
              key={lens.id}
              className="glass rounded-2xl p-4"
            >
              <span
                aria-hidden
                className="mb-3 block h-7 w-7 rounded-lg"
                style={{ background: lens.swatch }}
              />
              <div className="font-[family-name:var(--font-serif)] text-[16px] font-semibold text-[var(--color-ink)]">
                {lens.name}
              </div>
              <div className="mt-0.5 text-[12px] text-[var(--color-muted)]">
                {lens.subtitle}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* how it works */}
      <section className="mx-auto max-w-[820px] px-6 pb-24">
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            { n: "1", t: "Write it down", d: "Log the dream you saw, in English or Arabic." },
            { n: "2", t: "Choose a lens", d: "Islamic, Chinese, Western, or Spiritual." },
            { n: "3", t: "Keep the meaning", d: "Save the dream and its reading to your journal." },
          ].map((step) => (
            <div key={step.n} className="flex flex-col gap-2">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-[var(--color-chip)] text-[13px] font-bold text-[var(--color-teal)]">
                {step.n}
              </span>
              <div className="font-[family-name:var(--font-serif)] text-[17px] font-semibold text-[var(--color-ink)]">
                {step.t}
              </div>
              <p className="text-[13.5px] leading-relaxed text-[var(--color-ink-soft)]">
                {step.d}
              </p>
            </div>
          ))}
        </div>
      </section>

      <footer className="border-t border-[var(--color-line-soft)] py-8 text-center text-[12px] text-[var(--color-muted)]">
        © 2026 DreamLens · interpret and keep your dreams
      </footer>
    </main>
  );
}
