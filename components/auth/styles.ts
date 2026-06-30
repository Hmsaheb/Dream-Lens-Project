// Shared Tailwind class strings for the auth forms (keeps inputs consistent).

export const labelClass =
  "mb-1.5 block text-[12px] font-semibold uppercase tracking-wide text-[var(--color-muted)]";

export const fieldClass =
  "w-full rounded-xl border border-[var(--color-line)] bg-[var(--color-tint)] px-3.5 py-2.5 text-[14px] text-[var(--color-ink)] outline-none transition-colors placeholder:text-[var(--color-muted)] focus:border-[var(--color-indigo)]/50";

export const submitClass =
  "mt-1 rounded-xl bg-[var(--color-indigo)] px-4 py-3 text-center text-sm font-semibold text-[var(--color-on-primary)] transition-opacity hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-50";

export const errorClass =
  "rounded-lg bg-[#fdecec] px-3 py-2 text-[13px] text-[#b42318] dark:bg-[#3a1d1d] dark:text-[#ffb4ab]";
