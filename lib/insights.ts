// Analytics computed from a user's saved dreams for the Insights dashboard.
// All pure functions — no side effects — so they run on the server per request.

import { EMOTIONS, emotionById } from "@/lib/emotions";

export interface DreamRow {
  dream_date: string;
  title: string | null;
  body: string;
  emotions: string[];
}

/* ----------------------------- core symbols ------------------------------ */

const SYMBOLS: { label: string; test: RegExp }[] = [
  { label: "Moon", test: /\b(moon|moonlight|lunar)\b/i },
  { label: "Water", test: /\b(sea|ocean|water|river|lake|rain|wave|flood)\b/i },
  { label: "Birds", test: /\b(bird|birds|crow|owl|dove|eagle|wing)\b/i },
  { label: "Tree", test: /\b(tree|forest|woods|branch|root)\b/i },
  { label: "Fire", test: /\b(fire|flame|burn|smoke)\b/i },
  { label: "Snake", test: /\b(snake|serpent)\b/i },
  { label: "Stairs", test: /\b(stair|stairs|steps|ladder)\b/i },
  { label: "Door", test: /\b(door|gate|threshold|key)\b/i },
  { label: "Flight", test: /\b(fly|flying|flew|float|soar)\b/i },
  { label: "Falling", test: /\b(fall|fell|falling|drop)\b/i },
  { label: "Teeth", test: /\b(teeth|tooth)\b/i },
  { label: "Light", test: /\b(light|glow|sun|bright|shining)\b/i },
];

export function coreSymbols(dreams: DreamRow[], limit = 6) {
  const counts = new Map<string, number>();
  for (const d of dreams) {
    for (const s of SYMBOLS) {
      if (s.test.test(d.body)) counts.set(s.label, (counts.get(s.label) ?? 0) + 1);
    }
  }
  return [...counts.entries()]
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
}

/* -------------------------- theme distribution --------------------------- */

const THEMES: { key: string; color: string; test: RegExp }[] = [
  {
    key: "Nature & Wild",
    color: "#2dd4bf",
    test: /\b(sea|ocean|water|river|forest|mountain|tree|garden|beach|rain|animal|flower|field|sky)\b/i,
  },
  {
    key: "Flight & Space",
    color: "#c3b6f7",
    test: /\b(fly|flying|flew|float|star|moon|space|cloud|wing|soar|fall|falling)\b/i,
  },
  {
    key: "Travel & Paths",
    color: "#60a5fa",
    test: /\b(road|path|journey|walk|run|car|train|travel|stair|door|hallway|bridge|map)\b/i,
  },
  {
    key: "People & Bonds",
    color: "#f0abfc",
    test: /\b(family|friend|mother|father|love|crowd|stranger|child|wedding|baby|people)\b/i,
  },
  {
    key: "Fear & Shadow",
    color: "#fb7185",
    test: /\b(chase|escape|dark|monster|death|snake|fire|trapped|fear|scream|lost|blood)\b/i,
  },
];

const OTHER_COLOR = "#6f7789";

export function themeDistribution(dreams: DreamRow[]) {
  const counts = new Map<string, number>();
  for (const d of dreams) {
    let best = "Other";
    let bestHits = 0;
    for (const t of THEMES) {
      const hits = (d.body.match(new RegExp(t.test, "gi")) ?? []).length;
      if (hits > bestHits) {
        bestHits = hits;
        best = t.key;
      }
    }
    counts.set(best, (counts.get(best) ?? 0) + 1);
  }
  const total = dreams.length || 1;
  return [...counts.entries()]
    .map(([key, n]) => ({
      key,
      pct: Math.round((n / total) * 100),
      color: THEMES.find((t) => t.key === key)?.color ?? OTHER_COLOR,
    }))
    .sort((a, b) => b.pct - a.pct);
}

/* ------------------------- emotional resonance --------------------------- */

/** One point per dream (chronological): peak feeling intensity 0–5. */
export function resonanceSeries(dreams: DreamRow[]) {
  return [...dreams]
    .sort((a, b) => a.dream_date.localeCompare(b.dream_date))
    .map((d) => {
      const intensity = d.emotions
        .map((id) => emotionById(id)?.intensity ?? 0)
        .reduce((m, v) => Math.max(m, v), 0);
      return { label: d.dream_date, value: intensity };
    });
}

export function topEmotion(dreams: DreamRow[]) {
  const counts = new Map<string, number>();
  for (const d of dreams)
    for (const id of d.emotions) counts.set(id, (counts.get(id) ?? 0) + 1);
  let top: string | null = null;
  let max = 0;
  for (const [id, n] of counts) {
    if (n > max) {
      max = n;
      top = id;
    }
  }
  return top ? emotionById(top) ?? null : null;
}

/* ------------------------------ AI summary ------------------------------- */

const TITLES = ["The Shifting Tide", "Beneath the Surface", "A Quiet Turning", "The Inner Weather"];

export function narrativeSummary(dreams: DreamRow[]) {
  const themes = themeDistribution(dreams);
  const symbols = coreSymbols(dreams, 1);
  const emotion = topEmotion(dreams);
  const dominant = themes[0];

  // deterministic title choice (no Math.random) based on data shape
  const title = TITLES[(dreams.length + (dominant?.pct ?? 0)) % TITLES.length];

  const parts: string[] = [];
  if (dominant) {
    parts.push(
      `Across ${dreams.length} ${dreams.length === 1 ? "dream" : "dreams"}, your subconscious leans toward ${dominant.key.toLowerCase()} (${dominant.pct}%).`,
    );
  }
  if (emotion) {
    parts.push(
      `The feeling that recurs most is ${emotion.emoji} ${emotion.label.toLowerCase()}.`,
    );
  }
  if (symbols[0]) {
    parts.push(`${symbols[0].label} surfaces most often among your recurring symbols.`);
  }
  parts.push(
    "Notice where these threads meet — that intersection is often where a dream is trying to speak.",
  );

  return { title, text: parts.join(" ") };
}

export const ALL_EMOTIONS = EMOTIONS;

/** Builds an LLM prompt to write the "AI interpretation" narrative from stats. */
export function summaryPrompt(dreams: DreamRow[]): { system: string; user: string } {
  const themes = themeDistribution(dreams);
  const symbols = coreSymbols(dreams, 4);
  const emotion = topEmotion(dreams);

  const system =
    "You are a reflective dream analyst. In 60–110 words, second person, warm and " +
    "insightful (never alarming), summarize the emotional and symbolic patterns across " +
    "the reader's recent dreams and what psychological shift they might suggest. " +
    "Write in English. Return only the paragraph, no title or headings.";

  const user =
    `Recent dreams analysed: ${dreams.length}.\n` +
    `Theme distribution: ${themes.map((t) => `${t.key} ${t.pct}%`).join(", ")}.\n` +
    `Most frequent feeling: ${emotion ? emotion.label : "unspecified"}.\n` +
    `Recurring symbols: ${symbols.map((s) => `${s.label} (${s.count})`).join(", ") || "none yet"}.`;

  return { system, user };
}
