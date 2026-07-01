// Lens (tradition) definitions, prompts, and a mock fallback for DreamLens.
//
// One tradition is chosen per interpretation. The server route in
// app/api/interpret/route.ts calls OpenRouter with the tradition's system
// prompt; if no OPENROUTER_API_KEY is configured it falls back to
// `mockInterpretation` so the app is fully usable before the key is added.

export type LensId = "islamic" | "chinese" | "western" | "spiritual";

export interface Lens {
  id: LensId;
  name: string;
  subtitle: string;
  /** soft swatch colour (CSS var, theme-aware) */
  swatch: string;
  /** label shown next to the dream, e.g. "Islamic · Ibn Sirin" */
  heading: string;
}

export const LENSES: Lens[] = [
  {
    id: "islamic",
    name: "Islamic",
    subtitle: "Ibn Sirin tradition",
    swatch: "var(--swatch-islamic)",
    heading: "Islamic · Ibn Sirin",
  },
  {
    id: "chinese",
    name: "Chinese",
    subtitle: "Traditional",
    swatch: "var(--swatch-chinese)",
    heading: "Chinese",
  },
  {
    id: "western",
    name: "Western",
    subtitle: "Jung · Freud",
    swatch: "var(--swatch-western)",
    heading: "Western · Jung · Freud",
  },
  {
    id: "spiritual",
    name: "Spiritual",
    subtitle: "General",
    swatch: "var(--swatch-spiritual)",
    heading: "Spiritual",
  },
];

export function lensById(id: string): Lens | undefined {
  return LENSES.find((l) => l.id === id);
}

export interface Interpretation {
  tradition: LensId;
  heading: string;
  content: string;
  symbols: string[];
  model?: string | null;
}

/** Arabic Unicode range — used to detect RTL and to answer in Arabic. */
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

export function detectSymbols(dream: string): string[] {
  const found = SYMBOL_RULES.filter((r) => r.test.test(dream)).map((r) => r.symbol);
  return Array.from(new Set(found));
}

/** System prompt that frames the model as an interpreter in a given tradition. */
export function systemPrompt(tradition: LensId, lang: "ar" | "en" = "en"): string {
  const langRule =
    lang === "ar"
      ? "The dream is written in Arabic. You MUST write the entire interpretation in Arabic (Modern Standard Arabic), and nothing in English."
      : "Write the entire interpretation in English.";
  const shared =
    "You are a thoughtful dream interpreter. Interpret the user's dream in 120–200 words, " +
    `warm and reflective, never alarming. ${langRule} Do not add headings or disclaimers.`;
  const lens: Record<LensId, string> = {
    islamic:
      "Interpret strictly within the classical Islamic tradition of Ibn Sirin: " +
      "read symbols as signs of state, provision, and character, with a hopeful, measured tone.",
    chinese:
      "Interpret within traditional Chinese dream lore: balance of yin and yang, the five " +
      "elements, and the flow of qi; relate symbols to fortune, health, and life transitions.",
    western:
      "Interpret within Western depth psychology (Jung and Freud): symbols as expressions of " +
      "the unconscious, archetypes, and inner tensions moving toward individuation.",
    spiritual:
      "Interpret in a general spiritual register: read the dream as a gentle message for the " +
      "soul, focused on growth, trust, and reflection rather than literal prediction.",
  };
  return `${lens[tradition]} ${shared}`;
}

/** Deterministic fallback used when no OpenRouter key is configured. */
export function mockInterpretation(
  tradition: LensId,
  dream: string,
  symbols: string[],
  lang: "ar" | "en" = "en",
): string {
  if (lang === "ar") {
    const ar: Record<LensId, string> = {
      islamic:
        "على طريقة ابن سيرين، تُقرأ صور حلمك كإشارات إلى الحال والرزق. غالبًا ما يدل الطيران أو الصعود على الطموح وعلو الشأن، بينما يدل الهبوط الهادئ على عودة آمنة إلى الأمور. والماء الصافي الواسع بشارة خير بالعلم والسعة.",
      chinese:
        "يوازن التراث الصيني بين طاقتَي الين واليانغ في ما رأيت. يشير الماء المفتوح والحركة في الهواء إلى تدفّق «التشي» وموسم من التغيير، ويُقرأ الهبوط اللطيف كعودة الانسجام بعد فترة من الجهد.",
      western:
        "من منظور يونغ، هذه الرموز تعبير عن اللاوعي في سعيه نحو تحقيق الذات. قد يعبّر الطيران عن رغبة في تجاوز الحدود، والهبوط اللين عن مصالحة مع الذات الواقعية. أما فرويد فيسأل عن التوتر اليقظ الذي يحاول الحلم حلّه بهدوء.",
      spiritual:
        "بوصفه رسالة للروح، تدعوك صور الحلم إلى التأمل لا إلى التنبؤ الحرفي. حرية الطيران ونعومة الهبوط معًا توحيان بالثقة — بأنك محفوظ حتى وأنت تترك الأمور تمضي.",
    };
    return `${ar[tradition]}\n\n(تفسير تجريبي — أضِف مفتاح OpenRouter للحصول على قراءة حيّة بالذكاء الاصطناعي.)`;
  }
  const sym = symbols.length ? symbols.join(", ").toLowerCase() : "the images you describe";
  const body: Record<LensId, string> = {
    islamic:
      `In the tradition of Ibn Sirin, ${sym} are read as signs of state and provision. ` +
      `Rising or flying often points to ambition and elevated standing, while a calm descent ` +
      `suggests a safe return to one's affairs. Clear, wide water is generally a good omen of ` +
      `knowledge and ease.`,
    chinese:
      `Traditional Chinese dream lore weighs the balance of yin and yang in ${sym}. Open water ` +
      `and movement through air speak to flowing qi and a season of change. A gentle landing is ` +
      `read as harmony restored after a period of striving.`,
    western:
      `From a Jungian view, ${sym} are symbols of the unconscious working toward individuation. ` +
      `Flight can express a wish to transcend limits; a soft descent, a reconciliation with the ` +
      `grounded self. Freud would ask what waking tension the dream is quietly resolving.`,
    spiritual:
      `Read as a message for the soul, ${sym} invite reflection rather than literal prediction. ` +
      `The freedom of flight and the softness of the landing together suggest trust — that you ` +
      `are held even as you let go.`,
  };
  return `${body[tradition]}\n\n(Sample interpretation — add your OpenRouter API key to get a live AI reading.)`;
}
