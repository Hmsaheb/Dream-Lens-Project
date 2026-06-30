export default function TopBar({ firstName }: { firstName: string }) {
  return (
    <header className="sticky top-0 z-10 border-b border-[var(--color-line-soft)] bg-[var(--color-canvas)]/80 backdrop-blur">
      <div className="mx-auto flex max-w-[760px] items-center justify-between px-5 py-3.5">
        <div className="flex items-center gap-2">
          <span
            aria-hidden
            className="grid h-7 w-7 place-items-center rounded-lg bg-[var(--color-indigo)] text-sm text-white"
          >
            ✦
          </span>
          <span className="font-[family-name:var(--font-hand)] text-[26px] font-bold leading-none text-[var(--color-indigo)]">
            DreamLens
          </span>
        </div>
        <div className="flex items-center gap-2.5">
          <span className="hidden text-sm text-[var(--color-muted)] sm:inline">
            Hi, {firstName}
          </span>
          <span
            className="grid h-8 w-8 place-items-center rounded-full bg-[var(--color-chip)] text-xs font-semibold text-[var(--color-indigo)]"
            title={firstName}
          >
            {firstName.slice(0, 1).toUpperCase()}
          </span>
        </div>
      </div>
    </header>
  );
}
