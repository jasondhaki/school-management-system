"use server";

import { revalidatePath } from "next/cache";
import { createServiceRoleClient } from "@/lib/supabase/server";
import type { GradeWithStudent, SubjectAverage } from "@/lib/supabase/types";
import { gradeSchema, isValidUuid } from "@/lib/validation";
import type { ActionResult } from "@/lib/actions/types";

type GradeRow = {
  id: string;
  student_id: string;
  subject_id: string;
  assessment_name: string;
  score: number;
  max_score: number;
  date_recorded: string;
  students: { name: string } | null;
};

function toGradeWithStudent(row: GradeRow): GradeWithStudent {
  return {
    id: row.id,
    student_id: row.student_id,
    subject_id: row.subject_id,
    assessment_name: row.assessment_name,
    score: row.score,
    max_score: row.max_score,
    date_recorded: row.date_recorded,
    student_name: row.students?.name ?? "Unknown Student",
  };
}

export async function listGradesBySubject(subjectId: string): Promise<GradeWithStudent[]> {
  if (!isValidUuid(subjectId)) return [];

  const supabase = createServiceRoleClient();
  const { data, error } = await supabase
    .from("grades")
    .select("id, student_id, subject_id, assessment_name, score, max_score, date_recorded, students(name)")
    .eq("subject_id", subjectId)
    .order("date_recorded", { ascending: false });

  if (error) throw new Error(error.message);
  return ((data ?? []) as unknown as GradeRow[]).map(toGradeWithStudent);
}

export async function getStudentReportCard(studentId: string): Promise<SubjectAverage[]> {
  if (!isValidUuid(studentId)) return [];

  const supabase = createServiceRoleClient();
  const { data, error } = await supabase
    .from("grades")
    .select("subject_id, score, max_score, subjects(name)")
    .eq("student_id", studentId);

  if (error) throw new Error(error.message);

  const bySubject = new Map<string, { name: string; percentages: number[] }>();

  for (const row of (data ?? []) as unknown as Array<{
    subject_id: string;
    score: number;
    max_score: number;
    subjects: { name: string } | null;
  }>) {
    const entry = bySubject.get(row.subject_id) ?? {
      name: row.subjects?.name ?? "Unknown Subject",
      percentages: [],
    };
    entry.percentages.push((row.score / row.max_score) * 100);
    bySubject.set(row.subject_id, entry);
  }

  return Array.from(bySubject.entries())
    .map(([subject_id, { name, percentages }]) => ({
      subject_id,
      subject_name: name,
      average_percentage:
        percentages.reduce((sum, p) => sum + p, 0) / percentages.length,
      assessment_count: percentages.length,
    }))
    .sort((a, b) => a.subject_name.localeCompare(b.subject_name));
}

export async function createGrade(
  subjectId: string,
  input: unknown
): Promise<ActionResult> {
  if (!isValidUuid(subjectId)) return { success: false, error: "Invalid subject id" };

  const parsed = gradeSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  try {
    const supabase = createServiceRoleClient();
    const { error } = await supabase.from("grades").insert({
      subject_id: subjectId,
      student_id: parsed.data.student_id,
      assessment_name: parsed.data.assessment_name,
      score: Number(parsed.data.score),
      max_score: Number(parsed.data.max_score),
      date_recorded: parsed.data.date_recorded,
    });

    if (error) return { success: false, error: error.message };

    revalidatePath("/academics/gradebook");
    revalidatePath(`/students/${parsed.data.student_id}`);
    return { success: true, data: undefined };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Unexpected error" };
  }
}

export async function updateGrade(id: string, input: unknown): Promise<ActionResult> {
  if (!isValidUuid(id)) return { success: false, error: "Invalid grade id" };

  const parsed = gradeSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  try {
    const supabase = createServiceRoleClient();
    const { error } = await supabase
      .from("grades")
      .update({
        student_id: parsed.data.student_id,
        assessment_name: parsed.data.assessment_name,
        score: Number(parsed.data.score),
        max_score: Number(parsed.data.max_score),
        date_recorded: parsed.data.date_recorded,
      })
      .eq("id", id);

    if (error) return { success: false, error: error.message };

    revalidatePath("/academics/gradebook");
    revalidatePath(`/students/${parsed.data.student_id}`);
    return { success: true, data: undefined };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Unexpected error" };
  }
}

export async function deleteGrade(id: string, studentId: string): Promise<ActionResult> {
  if (!isValidUuid(id)) return { success: false, error: "Invalid grade id" };

  try {
    const supabase = createServiceRoleClient();
    const { error } = await supabase.from("grades").delete().eq("id", id);

    if (error) return { success: false, error: error.message };

    revalidatePath("/academics/gradebook");
    revalidatePath(`/students/${studentId}`);
    return { success: true, data: undefined };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Unexpected error" };
  }
}
