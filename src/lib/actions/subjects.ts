"use server";

import { revalidatePath } from "next/cache";
import { createServiceRoleClient } from "@/lib/supabase/server";
import type { SubjectWithTeacher } from "@/lib/supabase/types";
import { subjectSchema, blankToNull, isValidUuid } from "@/lib/validation";
import type { ActionResult } from "@/lib/actions/types";

type SubjectRow = {
  id: string;
  name: string;
  teacher_id: string | null;
  personnel: { name: string } | null;
};

function toSubjectWithTeacher(row: SubjectRow): SubjectWithTeacher {
  return {
    id: row.id,
    name: row.name,
    teacher_id: row.teacher_id,
    teacher_name: row.personnel?.name ?? null,
  };
}

export async function listSubjects(): Promise<SubjectWithTeacher[]> {
  const supabase = createServiceRoleClient();
  const { data, error } = await supabase
    .from("subjects")
    .select("id, name, teacher_id, personnel(name)")
    .order("name", { ascending: true });

  if (error) throw new Error(error.message);
  return ((data ?? []) as unknown as SubjectRow[]).map(toSubjectWithTeacher);
}

export async function createSubject(input: unknown): Promise<ActionResult> {
  const parsed = subjectSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  try {
    const supabase = createServiceRoleClient();
    const { error } = await supabase.from("subjects").insert({
      name: parsed.data.name,
      teacher_id: blankToNull(parsed.data.teacher_id),
    });

    if (error) return { success: false, error: error.message };

    revalidatePath("/academics/gradebook");
    return { success: true, data: undefined };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Unexpected error" };
  }
}

export async function updateSubject(id: string, input: unknown): Promise<ActionResult> {
  if (!isValidUuid(id)) return { success: false, error: "Invalid subject id" };

  const parsed = subjectSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  try {
    const supabase = createServiceRoleClient();
    const { error } = await supabase
      .from("subjects")
      .update({
        name: parsed.data.name,
        teacher_id: blankToNull(parsed.data.teacher_id),
      })
      .eq("id", id);

    if (error) return { success: false, error: error.message };

    revalidatePath("/academics/gradebook");
    return { success: true, data: undefined };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Unexpected error" };
  }
}
