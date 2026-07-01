"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { LENSES, type LensId } from "@/lib/interpretations";

const VALID = new Set(LENSES.map((l) => l.id));

export type SaveResult =
  | { ok: true; dreamId: string }
  | { ok: false; error: string };

interface SaveInput {
  dreamDate: string; // YYYY-MM-DD
  title: string;
  body: string;
  emotions: string[];
  interpretations: { tradition: LensId; content: string; model: string | null }[];
}

/**
 * Persists a dream together with the interpretation the user chose to keep.
 * RLS guarantees rows are scoped to the signed-in user.
 */
export async function saveDream(input: SaveInput): Promise<SaveResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "You need to be signed in." };

  const body = input.body.trim();
  if (!body) return { ok: false, error: "The dream is empty." };

  const interpretations = (input.interpretations ?? []).filter((i) =>
    VALID.has(i.tradition),
  );
  if (interpretations.length === 0) {
    return { ok: false, error: "No interpretation to save." };
  }

  const { data: dream, error: dreamErr } = await supabase
    .from("dreams")
    .insert({
      user_id: user.id,
      dream_date: input.dreamDate,
      title: input.title.trim() || null,
      body,
      emotions: input.emotions ?? [],
    })
    .select("id")
    .single();

  if (dreamErr || !dream) {
    return { ok: false, error: dreamErr?.message ?? "Could not save the dream." };
  }

  const { error: interpErr } = await supabase.from("interpretations").insert(
    interpretations.map((i) => ({
      dream_id: dream.id,
      user_id: user.id,
      tradition: i.tradition,
      content: i.content,
      model: i.model,
    })),
  );

  if (interpErr) {
    return { ok: false, error: interpErr.message };
  }

  revalidatePath("/journal");
  return { ok: true, dreamId: dream.id };
}
