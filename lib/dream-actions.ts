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
  tradition: LensId;
  content: string;
  model: string | null;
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
  if (!VALID.has(input.tradition)) {
    return { ok: false, error: "Unknown interpretation method." };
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

  const { error: interpErr } = await supabase.from("interpretations").insert({
    dream_id: dream.id,
    user_id: user.id,
    tradition: input.tradition,
    content: input.content,
    model: input.model,
  });

  if (interpErr) {
    return { ok: false, error: interpErr.message };
  }

  revalidatePath("/journal");
  return { ok: true, dreamId: dream.id };
}
