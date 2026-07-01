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
  const model = Deno.env.get("OPENROUTER_MODEL") ?? "anthropic/claude-sonnet-4.6";
  if (!key) return json({ error: "OPENROUTER_API_KEY is not set" }, 500);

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

    if (!r.ok) {
      const detail = await r.text();
      return json({ error: `OpenRouter ${r.status}`, detail: detail.slice(0, 300) }, 502);
    }

    const data = await r.json();
    const content: string = data?.choices?.[0]?.message?.content?.trim() ?? "";
    if (!content) return json({ error: "Empty completion" }, 502);
    return json({ content, model });
  } catch (e) {
    return json({ error: String(e) }, 500);
  }
});
