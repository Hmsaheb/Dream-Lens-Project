import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { callAI } from "@/lib/openrouter";
import {
  LENSES,
  lensById,
  detectSymbols,
  isArabic,
  systemPrompt,
  mockInterpretation,
  type LensId,
} from "@/lib/interpretations";

const VALID = new Set(LENSES.map((l) => l.id));

export async function POST(request: Request) {
  // Only signed-in users may interpret.
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  }

  let payload: { title?: string; dream?: string; tradition?: string };
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const dream = (payload.dream ?? "").trim();
  const tradition = payload.tradition as LensId;

  if (!dream) {
    return NextResponse.json({ error: "The dream text is empty." }, { status: 400 });
  }
  if (!VALID.has(tradition)) {
    return NextResponse.json({ error: "Unknown interpretation method." }, { status: 400 });
  }

  const lens = lensById(tradition)!;
  const symbols = detectSymbols(dream);
  const lang = isArabic(dream) ? "ar" : "en";

  // Live AI via the Supabase `openrouter` Edge Function (holds the API key).
  const {
    data: { session },
  } = await supabase.auth.getSession();

  const userPrompt = payload.title
    ? `Dream title: ${payload.title}\n\nDream:\n${dream}`
    : dream;

  const aiContent = session?.access_token
    ? await callAI({
        system: systemPrompt(tradition, lang),
        user: userPrompt,
        accessToken: session.access_token,
      })
    : null;

  return NextResponse.json({
    tradition,
    heading: lens.heading,
    content: aiContent ?? mockInterpretation(tradition, dream, symbols, lang),
    symbols,
    model: aiContent ? "openrouter" : null,
  });
}
