// Server-side helper: calls the Supabase `openrouter` Edge Function, which holds
// the OPENROUTER_API_KEY secret and proxies to OpenRouter. Returns the completion
// text, or null on any failure (so callers can fall back to a mock).

export async function callAI(opts: {
  system?: string;
  user: string;
  accessToken: string;
  maxTokens?: number;
}): Promise<string | null> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anon || !opts.accessToken) return null;

  try {
    const r = await fetch(`${url}/functions/v1/openrouter`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${opts.accessToken}`,
        apikey: anon,
      },
      body: JSON.stringify({
        system: opts.system,
        user: opts.user,
        max_tokens: opts.maxTokens,
      }),
    });
    if (!r.ok) {
      console.error("openrouter fn error", r.status, await r.text().catch(() => ""));
      return null;
    }
    const data = await r.json();
    return typeof data?.content === "string" && data.content ? data.content : null;
  } catch (e) {
    console.error("callAI failed", e);
    return null;
  }
}
