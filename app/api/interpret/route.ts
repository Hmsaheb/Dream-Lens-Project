import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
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
  const apiKey = process.env.OPENROUTER_API_KEY;
  const model = process.env.OPENROUTER_MODEL || "anthropic/claude-3.7-sonnet";

  // No key configured yet → deterministic sample so the app still works.
  if (!apiKey) {
    return NextResponse.json({
      tradition,
      heading: lens.heading,
      content: mockInterpretation(tradition, dream, symbols, lang),
      symbols,
      model: null,
    });
  }

  try {
    const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": process.env.OPENROUTER_APP_URL || "http://localhost:3000",
        "X-Title": process.env.OPENROUTER_APP_NAME || "DreamLens",
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: systemPrompt(tradition, lang) },
          {
            role: "user",
            content: payload.title
              ? `Dream title: ${payload.title}\n\nDream:\n${dream}`
              : dream,
          },
        ],
        temperature: 0.8,
        max_tokens: 600,
      }),
    });

    if (!res.ok) {
      const detail = await res.text();
      console.error("OpenRouter error", res.status, detail);
      return NextResponse.json(
        { error: "The interpretation service is unavailable right now." },
        { status: 502 },
      );
    }

    const data = await res.json();
    const content: string =
      data?.choices?.[0]?.message?.content?.trim() ?? "";

    if (!content) {
      return NextResponse.json(
        { error: "No interpretation was returned. Please try again." },
        { status: 502 },
      );
    }

    return NextResponse.json({
      tradition,
      heading: lens.heading,
      content,
      symbols,
      model,
    });
  } catch (err) {
    console.error("Interpret route failed", err);
    return NextResponse.json(
      { error: "Something went wrong while interpreting." },
      { status: 500 },
    );
  }
}
