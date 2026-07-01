import Link from "next/link";
import { signOut } from "@/lib/auth-actions";

/** App header for signed-in screens: brand, nav, first name, sign out. */
export default function TopBar({
  firstName,
  active,
}: {
  firstName: string;
  active?: "today" | "journal" | "insights";
}) {
  const navLink = (key: "today" | "journal" | "insights") =>
    `text-[13px] font-medium transition-colors ${
      active === key
        ? "text-[var(--color-teal)]"
        : "text-[var(--color-ink-soft)] hover:text-[var(--color-ink)]"
    }`;

  return (
    <header className="sticky top-0 z-20 border-b border-[var(--color-line-soft)] bg-[var(--color-canvas)]/80 backdrop-blur">
      <div className="app-header mx-auto flex max-w-[760px] items-center justify-between gap-2 px-4 pb-3.5 sm:px-5">
        <div className="flex items-center gap-3 sm:gap-5">
          <Link href="/today" className="flex items-center gap-2" aria-label="DreamLens">
            <span aria-hidden className="text-[19px] leading-none text-[var(--color-teal)]">
              ☾
            </span>
            <span className="font-[family-name:var(--font-serif)] text-[22px] font-bold leading-none text-[var(--color-ink)]">
              DreamLens
            </span>
          </Link>
          <nav className="flex items-center gap-3 sm:gap-4">
            <Link href="/today" className={navLink("today")}>
              Today
            </Link>
            <Link href="/journal" className={navLink("journal")}>
              Journal
            </Link>
            <Link href="/insights" className={navLink("insights")}>
              Insights
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="hidden text-sm text-[var(--color-muted)] sm:inline">
            Hi, {firstName}
          </span>
          <span
            className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[var(--color-chip)] text-xs font-semibold text-[var(--color-indigo)]"
            title={firstName}
          >
            {firstName.slice(0, 1).toUpperCase()}
          </span>
          <form action={signOut}>
            <button
              type="submit"
              className="whitespace-nowrap rounded-lg px-2 py-1 text-[12px] font-medium text-[var(--color-ink-soft)] transition-colors hover:text-[var(--color-ink)]"
              title="Sign out"
            >
              Sign out
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}
