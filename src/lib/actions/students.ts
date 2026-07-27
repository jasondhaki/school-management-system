"use server";

import { revalidatePath } from "next/cache";
import { createServerClient } from "@/lib/supabase/server";
import type { Student } from "@/lib/supabase/types";
import { studentSchema } from "@/lib/validation";
import type { ActionResult } from "@/lib/actions/types";

export async function listStudents(): Promise<Student[]> {
  const supabase = createServerClient();
  const { data, error } = await supabase
    .from("students")
    .select("*")
    .order("created_at", { ascending: true });

  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function createStudent(input: unknown): Promise<ActionResult> {
  const parsed = studentSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const supabase = createServerClient();
  const { error } = await supabase.from("students").insert(parsed.data);

  if (error) return { success: false, error: error.message };

  revalidatePath("/");
  return { success: true, data: undefined };
}

export async function updateStudent(id: string, input: unknown): Promise<ActionResult> {
  if (!id) return { success: false, error: "Missing student id" };

  const parsed = studentSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const supabase = createServerClient();
  const { error } = await supabase.from("students").update(parsed.data).eq("id", id);

  if (error) return { success: false, error: error.message };

  revalidatePath("/");
  return { success: true, data: undefined };
}

export async function deleteStudent(id: string): Promise<ActionResult> {
  if (!id) return { success: false, error: "Missing student id" };

  const supabase = createServerClient();
  const { error } = await supabase.from("students").delete().eq("id", id);

  if (error) return { success: false, error: error.message };

  revalidatePath("/");
  return { success: true, data: undefined };
}
