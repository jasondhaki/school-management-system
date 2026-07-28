"use server";

import { revalidatePath } from "next/cache";
import { createServiceRoleClient } from "@/lib/supabase/server";
import type { Student } from "@/lib/supabase/types";
import { studentSchema, isValidUuid, blankToNull, type StudentFormValues } from "@/lib/validation";
import type { ActionResult } from "@/lib/actions/types";

function toStudentRow(values: StudentFormValues) {
  return {
    name: values.name,
    grade: values.grade,
    parent_contact: values.parent_contact,
    date_of_birth: blankToNull(values.date_of_birth),
    blood_group: blankToNull(values.blood_group),
    medical_conditions: blankToNull(values.medical_conditions),
    address: blankToNull(values.address),
    enrollment_date: blankToNull(values.enrollment_date),
  };
}

export async function listStudents(): Promise<Student[]> {
  const supabase = createServiceRoleClient();
  const { data, error } = await supabase
    .from("students")
    .select("*")
    .order("created_at", { ascending: true });

  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function getStudentById(id: string): Promise<Student | null> {
  if (!isValidUuid(id)) return null;

  const supabase = createServiceRoleClient();
  const { data, error } = await supabase
    .from("students")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data;
}

export async function createStudent(input: unknown): Promise<ActionResult> {
  const parsed = studentSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  try {
    const supabase = createServiceRoleClient();
    const { error } = await supabase.from("students").insert(toStudentRow(parsed.data));

    if (error) return { success: false, error: error.message };

    revalidatePath("/");
    revalidatePath("/directory");
    return { success: true, data: undefined };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Unexpected error" };
  }
}

export async function updateStudent(id: string, input: unknown): Promise<ActionResult> {
  if (!id) return { success: false, error: "Missing student id" };

  const parsed = studentSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  try {
    const supabase = createServiceRoleClient();
    const { error } = await supabase
      .from("students")
      .update(toStudentRow(parsed.data))
      .eq("id", id);

    if (error) return { success: false, error: error.message };

    revalidatePath("/");
    revalidatePath("/directory");
    revalidatePath(`/students/${id}`);
    return { success: true, data: undefined };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Unexpected error" };
  }
}

export async function deleteStudent(id: string): Promise<ActionResult> {
  if (!id) return { success: false, error: "Missing student id" };

  try {
    const supabase = createServiceRoleClient();
    const { error } = await supabase.from("students").delete().eq("id", id);

    if (error) return { success: false, error: error.message };

    revalidatePath("/");
    revalidatePath("/directory");
    revalidatePath(`/students/${id}`);
    return { success: true, data: undefined };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Unexpected error" };
  }
}
