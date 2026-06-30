/** Derive a friendly first name from the stored full name (falls back to email). */
export function firstNameFromProfile(
  fullName?: string | null,
  email?: string | null,
): string {
  const name = (fullName ?? "").trim();
  if (name) return name.split(/\s+/)[0];
  if (email) return email.split("@")[0];
  return "there";
}

/** Today's date as YYYY-MM-DD (server-local), for date inputs. */
export function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

/** Format a YYYY-MM-DD date string for display. */
export function formatDreamDate(date: string): string {
  const d = new Date(date + "T00:00:00");
  return d.toLocaleDateString(undefined, {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}
