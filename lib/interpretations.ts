// Lens definitions + mock interpretation engine for DreamLens Section B.
//
// There is no real AI backend wired up yet, so `interpretDream` returns
// canned, lens-flavoured text after a short delay to mimic the real call.
// Swap the body of `interpretDream` for a fetch to your interpretation API
// when it exists — the shape returned here is what the UI consumes.

export type LensId = "islamic" | "chinese" | "western" | "spiritual";

export interface Lens {
  id: LensId;
  name: string;
  subtitle: string;
  /** soft swatch colour, matching the wireframe */
  swatch: string;
}

export const LENSES: Lens[] = [
  { id: "islamic", name: "Islamic", subtitle: "Ibn Sirin tradition", swatch: "var(--swatch-islamic)" },
  { id: "chinese", name: "Chinese", subtitle: "Traditional", swatch: "var(--swatch-chinese)" },
  { id: "western", name: "Western", subtitle: "Jung · Freud", swatch: "var(--swatch-western)" },
  { id: "spiritual", name: "Spiritual", subtitle: "General", swatch: "var(--swatch-spiritual)" },
];

export interface Interpretation {
  lens: LensId;
  /** headline shown next to the lens name, e.g. "Islamic · Ibn Sirin" */
  heading: string;
  body: string;
  /** symbols detected in the dream, e.g. ["Water", "Flight"] */
  symbols: string[];
}

/** Arabic Unicode range — used to flip the composer to RTL automatically. */
const ARABIC = /[؀-ۿݐ-ݿࢠ-ࣿﭐ-﷿ﹰ-﻿]/;

export function isArabic(text: string): boolean {
  return ARABIC.test(text);
}

const SYMBOL_RULES: { test: RegExp; symbol: string }[] = [
  { test: /\b(sea|ocean|water|river|rain|swim|wave)\b/i, symbol: "Water" },
  { test: /\b(fly|flying|flew|float|soar|sky|wing)\b/i, symbol: "Flight" },
  { test: /\b(fall|fell|falling|drop)\b/i, symbol: "Falling" },
  { test: /\b(fire|burn|flame)\b/i, symbol: "Fire" },
  { test: /\b(snake|serpent)\b/i, symbol: "Snake" },
  { test: /\b(teeth|tooth)\b/i, symbol: "Teeth" },
  { test: /\b(chase|chased|run|running|escape)\b/i, symbol: "Pursuit" },
  { test: /\b(dead|death|die|grave)\b/i, symbol: "Death" },
];

function detectSymbols(dream: string): string[] {
  const found = SYMBOL_RULES.filter((r) => r.test.test(dream)).map((r) => r.symbol);
  return found.length ? Array.from(new Set(found)) : ["Open theme"];
}

function lensBody(lens: LensId, dream: string, symbols: string[]): { heading: string; body: string } {
  const sym = symbols.join(", ").toLowerCase();
  switch (lens) {
    case "islamic":
      return {
        heading: "Islamic · Ibn Sirin",
        body:
          `In the tradition of Ibn Sirin, the imagery here (${sym}) is read as a sign of state and provision. ` +
          `Rising or flying often points to ambition and elevated standing, while a calm descent suggests a safe return to one's affairs. ` +
          `Water seen as clear and wide is generally a good omen of knowledge and ease.`,
      };
    case "chinese":
      return {
        heading: "Chinese",
        body:
          `Traditional Chinese dream lore weighs the balance of yin and yang in what you saw (${sym}). ` +
          `Open water and movement through air speak to flowing qi and a season of change. ` +
          `A gentle landing is read as harmony restored after a period of striving.`,
      };
    case "western":
      return {
        heading: "Western · Jung · Freud",
        body:
          `From a Jungian view, these motifs (${sym}) are symbols of the unconscious working toward individuation. ` +
          `Flight can express a wish to transcend limits; the descent, a reconciliation with the grounded self. ` +
          `Freud would ask what waking tension the dream is quietly resolving.`,
      };
    case "spiritual":
      return {
        heading: "Spiritual",
        body:
          `Read as a message for the soul, the dream's images (${sym}) invite reflection rather than literal prediction. ` +
          `The freedom of flight and the softness of the landing together suggest trust — that you are held even as you let go.`,
      };
  }
}

export interface InterpretRequest {
  title: string;
  dream: string;
  lenses: LensId[];
}

/**
 * Mock interpretation call. Resolves after ~1.4s to mimic a model request.
 * Replace with a real API call when the backend is ready.
 */
export function interpretDream(req: InterpretRequest): Promise<Interpretation[]> {
  const symbols = detectSymbols(req.dream);
  const results = req.lenses.map((lens) => {
    const { heading, body } = lensBody(lens, req.dream, symbols);
    return { lens, heading, body, symbols };
  });
  return new Promise((resolve) => setTimeout(() => resolve(results), 1400));
}
