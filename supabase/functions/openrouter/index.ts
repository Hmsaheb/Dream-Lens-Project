import "jsr:@supabase/functions-js/edge-runtime.d.ts";

// Thin OpenRouter proxy. Reads OPENROUTER_API_KEY (and optional OPENROUTER_MODEL)
// from Supabase Edge Function secrets, so the key never leaves the backend.
// JWT-verified: only signed-in DreamLens users can call it.
//
// Deployed to the DreamLens Supabase project as function `openrouter`.
// Secrets to set (Supabase → Edge Functions → Secrets):
//   OPENROUTER_API_KEY   (required)
//   OPENROUTER_MODEL     (optional, default anthropic/claude-sonnet-4.6)

function json(obj: unknown, status = 200): Response {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const key = Deno.env.get("OPENROUTER_API_KEY");
  if (!key) return json({ error: "OPENROUTER_API_KEY is not set" }, 500);

  // Free ChatGPT (OpenAI GPT) models. Free tiers are rate-limited upstream, so
  // we try each in turn and roll over on 429/503. Override with OPENROUTER_MODEL.
  const configured = Deno.env.get("OPENROUTER_MODEL");
  const candidates = configured
    ? [configured]
    : ["openai/gpt-oss-120b:free", "openai/gpt-oss-20b:free"];

  let body: { system?: string; user?: string; max_tokens?: number };
  try {
    body = await req.json();
  } catch {
    return json({ error: "Invalid JSON body" }, 400);
  }
  if (!body.user) return json({ error: "Missing user prompt" }, 400);

  const messages = [
    ...(body.system ? [{ role: "system", content: body.system }] : []),
    { role: "user", content: body.user },
  ];

  let lastErr = "no models tried";
  for (const model of candidates) {
    try {
      const r = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${key}`,
          "Content-Type": "application/json",
          "HTTP-Referer": "https://dreamlens.app",
          "X-Title": "DreamLens",
        },
        body: JSON.stringify({
          model,
          messages,
          temperature: 0.8,
          max_tokens: body.max_tokens ?? 600,
        }),
      });

      if (r.ok) {
        const data = await r.json();
        const content: string = data?.choices?.[0]?.message?.content?.trim() ?? "";
        if (content) return json({ content, model });
        lastErr = "empty completion";
        continue;
      }

      const detail = await r.text();
      lastErr = `OpenRouter ${r.status}: ${detail.slice(0, 200)}`;
      // roll over to the next model on rate-limit / unavailable
      if (r.status === 429 || r.status === 503 || r.status === 502) continue;
      return json({ error: lastErr }, 502);
    } catch (e) {
      lastErr = String(e);
    }
  }
  return json({ error: lastErr }, 502);
});
