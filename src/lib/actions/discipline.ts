"use server";

import { revalidatePath } from "next/cache";
import { createServiceRoleClient } from "@/lib/supabase/server";
import type {
  DisciplineRecordWithReporter,
  DisciplineRecordWithStudent,
} from "@/lib/supabase/types";
import { disciplineSchema, blankToNull, isValidUuid } from "@/lib/validation";
import type { ActionResult } from "@/lib/actions/types";

type DisciplineRow = {
  id: string;
  student_id: string;
  incident_date: string;
  title: string;
  description: string | null;
  action_taken: string | null;
  reporter_id: string | null;
};

export async function listDisciplineRecords(): Promise<DisciplineRecordWithStudent[]> {
  const supabase = createServiceRoleClient();
  const { data, error } = await supabase
    .from("discipline_records")
    .select(
      "id, student_id, incident_date, title, description, action_taken, reporter_id, students(name)"
    )
    .order("incident_date", { ascending: false });

  if (error) throw new Error(error.message);

  return ((data ?? []) as unknown as Array<DisciplineRow & { students: { name: string } | null }>).map(
    (row) => ({
      id: row.id,
      student_id: row.student_id,
      incident_date: row.incident_date,
      title: row.title,
      description: row.description,
      action_taken: row.action_taken,
      reporter_id: row.reporter_id,
      student_name: row.students?.name ?? "Unknown Student",
    })
  );
}

export async function listDisciplineRecordsByStudent(
  studentId: string
): Promise<DisciplineRecordWithReporter[]> {
  if (!isValidUuid(studentId)) return [];

  const supabase = createServiceRoleClient();
  const { data, error } = await supabase
    .from("discipline_records")
    .select(
      "id, student_id, incident_date, title, description, action_taken, reporter_id, personnel(name)"
    )
    .eq("student_id", studentId)
    .order("incident_date", { ascending: false });

  if (error) throw new Error(error.message);

  return ((data ?? []) as unknown as Array<DisciplineRow & { personnel: { name: string } | null }>).map(
    (row) => ({
      id: row.id,
      student_id: row.student_id,
      incident_date: row.incident_date,
      title: row.title,
      description: row.description,
      action_taken: row.action_taken,
      reporter_id: row.reporter_id,
      reporter_name: row.personnel?.name ?? null,
    })
  );
}

export async function createDisciplineRecord(input: unknown): Promise<ActionResult> {
  const parsed = disciplineSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  try {
    const supabase = createServiceRoleClient();
    const { error } = await supabase.from("discipline_records").insert({
      student_id: parsed.data.student_id,
      incident_date: parsed.data.incident_date,
      title: parsed.data.title,
      description: blankToNull(parsed.data.description),
      action_taken: blankToNull(parsed.data.action_taken),
      reporter_id: blankToNull(parsed.data.reporter_id),
    });

    if (error) return { success: false, error: error.message };

    revalidatePath("/discipline");
    revalidatePath(`/students/${parsed.data.student_id}`);
    return { success: true, data: undefined };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Unexpected error" };
  }
}

export async function updateDisciplineRecord(
  id: string,
  input: unknown
): Promise<ActionResult> {
  if (!isValidUuid(id)) return { success: false, error: "Invalid record id" };

  const parsed = disciplineSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  try {
    const supabase = createServiceRoleClient();
    const { error } = await supabase
      .from("discipline_records")
      .update({
        student_id: parsed.data.student_id,
        incident_date: parsed.data.incident_date,
        title: parsed.data.title,
        description: blankToNull(parsed.data.description),
        action_taken: blankToNull(parsed.data.action_taken),
        reporter_id: blankToNull(parsed.data.reporter_id),
      })
      .eq("id", id);

    if (error) return { success: false, error: error.message };

    revalidatePath("/discipline");
    revalidatePath(`/students/${parsed.data.student_id}`);
    return { success: true, data: undefined };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Unexpected error" };
  }
}

export async function deleteDisciplineRecord(
  id: string,
  studentId: string
): Promise<ActionResult> {
  if (!isValidUuid(id)) return { success: false, error: "Invalid record id" };

  try {
    const supabase = createServiceRoleClient();
    const { error } = await supabase.from("discipline_records").delete().eq("id", id);

    if (error) return { success: false, error: error.message };

    revalidatePath("/discipline");
    revalidatePath(`/students/${studentId}`);
    return { success: true, data: undefined };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Unexpected error" };
  }
}
