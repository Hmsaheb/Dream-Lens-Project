import Link from "next/link";

/** Centered, themed wrapper for the auth pages. */
export default function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer: React.ReactNode;
}) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-5 py-12">
      <Link
        href="/"
        className="mb-8 flex items-center gap-2"
        aria-label="DreamLens home"
      >
        <span
          aria-hidden
          className="grid h-8 w-8 place-items-center rounded-lg bg-[var(--color-indigo)] text-base text-white"
        >
          ✦
        </span>
        <span className="font-[family-name:var(--font-hand)] text-[28px] font-bold leading-none text-[var(--color-indigo)]">
          DreamLens
        </span>
      </Link>

      <div className="w-full max-w-[400px] rounded-3xl border border-[var(--color-line)] bg-[var(--color-card)] p-7 shadow-[0_10px_40px_-12px_rgba(67,56,202,0.18)]">
        <h1 className="font-[family-name:var(--font-serif)] text-[24px] font-semibold text-[var(--color-ink)]">
          {title}
        </h1>
        <p className="mt-1 text-[13.5px] text-[var(--color-ink-soft)]">
          {subtitle}
        </p>
        <div className="mt-6">{children}</div>
      </div>

      <p className="mt-6 text-[13.5px] text-[var(--color-ink-soft)]">{footer}</p>
    </main>
  );
}
