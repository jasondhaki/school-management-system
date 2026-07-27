"use server";

import { revalidatePath } from "next/cache";
import { createServerClient } from "@/lib/supabase/server";
import type { Personnel } from "@/lib/supabase/types";
import type { ActionResult } from "@/lib/actions/types";
import { personnelSchema } from "@/lib/validation";

export async function listPersonnel(): Promise<Personnel[]> {
  const supabase = createServerClient();
  const { data, error } = await supabase
    .from("personnel")
    .select("*")
    .order("created_at", { ascending: true });

  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function createPersonnel(input: unknown): Promise<ActionResult> {
  const parsed = personnelSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const supabase = createServerClient();
  const { error } = await supabase.from("personnel").insert(parsed.data);

  if (error) return { success: false, error: error.message };

  revalidatePath("/");
  return { success: true, data: undefined };
}

export async function updatePersonnel(id: string, input: unknown): Promise<ActionResult> {
  if (!id) return { success: false, error: "Missing personnel id" };

  const parsed = personnelSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const supabase = createServerClient();
  const { error } = await supabase.from("personnel").update(parsed.data).eq("id", id);

  if (error) return { success: false, error: error.message };

  revalidatePath("/");
  return { success: true, data: undefined };
}

export async function deletePersonnel(id: string): Promise<ActionResult> {
  if (!id) return { success: false, error: "Missing personnel id" };

  const supabase = createServerClient();
  const { error } = await supabase.from("personnel").delete().eq("id", id);

  if (error) return { success: false, error: error.message };

  revalidatePath("/");
  return { success: true, data: undefined };
}
