import Link from "next/link";
import { redirect } from "next/navigation";
import TopBar from "@/components/TopBar";
import PerspectiveCard from "@/components/PerspectiveCard";
import { createClient } from "@/lib/supabase/server";
import { firstNameFromProfile, formatDreamDate } from "@/lib/user";
import { lensById, type LensId } from "@/lib/interpretations";
import { emotionById } from "@/lib/emotions";

export default async function JournalPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const [{ data: profile }, { data: dreams }] = await Promise.all([
    supabase.from("profiles").select("full_name").eq("id", user.id).single(),
    supabase
      .from("dreams")
      .select("id, dream_date, title, body, emotions, interpretations(tradition, content)")
      .order("dream_date", { ascending: false })
      .order("created_at", { ascending: false }),
  ]);

  const firstName = firstNameFromProfile(profile?.full_name, user.email);

  return (
    <main className="min-h-dvh">
      <TopBar firstName={firstName} active="journal" />

      <div className="mx-auto max-w-[760px] px-4 pb-safe pt-7 sm:px-5">
        <div className="mb-1 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--color-muted)]">
          Your record
        </div>
        <h1 className="mb-6 font-[family-name:var(--font-serif)] text-[34px] font-bold leading-tight text-[var(--color-ink)]">
          Dream journal
        </h1>

        {!dreams || dreams.length === 0 ? (
          <div className="rounded-3xl border border-[var(--color-line)] bg-[var(--color-card)] px-6 py-12 text-center shadow-[0_8px_30px_-12px_rgba(67,56,202,0.12)]">
            <p className="text-[15px] text-[var(--color-ink-soft)]">
              No dreams yet.
            </p>
            <Link
              href="/today"
              className="mt-4 inline-block rounded-xl bg-[var(--color-indigo)] px-4 py-2.5 text-sm font-semibold text-[var(--color-on-primary)] transition-opacity hover:opacity-95"
            >
              ✦ Interpret your first dream
            </Link>
          </div>
        ) : (
          <div className="flex flex-col gap-5">
            {dreams.map((d) => (
              <article
                key={d.id}
                className="overflow-hidden rounded-3xl border border-[var(--color-line)] bg-[var(--color-card)] shadow-[0_8px_30px_-12px_rgba(67,56,202,0.12)]"
              >
                <div className="border-b border-[var(--color-line-soft)] bg-[var(--color-tint)] px-5 py-4">
                  <div className="text-[11px] font-medium uppercase tracking-wide text-[var(--color-muted)]">
                    {formatDreamDate(d.dream_date)}
                  </div>
                  {d.title ? (
                    <h2 className="mt-1 font-[family-name:var(--font-serif)] text-[17px] font-semibold text-[var(--color-ink)]">
                      {d.title}
                    </h2>
                  ) : null}
                  <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--color-ink-soft)]">
                    {d.body}
                  </p>
                  {d.emotions && d.emotions.length > 0 ? (
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {d.emotions.map((eid) => {
                        const em = emotionById(eid);
                        if (!em) return null;
                        return (
                          <span
                            key={eid}
                            className="flex items-center gap-1 rounded-full bg-[var(--color-chip)] px-2.5 py-1 text-[11px] text-[var(--color-ink-soft)]"
                          >
                            <span aria-hidden>{em.emoji}</span>
                            {em.label}
                          </span>
                        );
                      })}
                    </div>
                  ) : null}
                </div>

                {d.interpretations && d.interpretations.length > 0 ? (
                  <div className="flex flex-col gap-3 p-4">
                    {d.interpretations.map((it, i) => {
                      const lens = lensById(it.tradition);
                      return (
                        <PerspectiveCard
                          key={i}
                          result={{
                            tradition: it.tradition as LensId,
                            heading: lens?.heading ?? it.tradition,
                            content: it.content,
                            symbols: [],
                          }}
                        />
                      );
                    })}
                  </div>
                ) : null}
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
