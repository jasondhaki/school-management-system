"use server";

import { revalidatePath } from "next/cache";
import { createServiceRoleClient } from "@/lib/supabase/server";
import type { GradeWithStudent, SubjectAverage } from "@/lib/supabase/types";
import { gradeSchema, isValidUuid } from "@/lib/validation";
import type { ActionResult } from "@/lib/actions/types";
import { gradeLetter, percentageToGpa } from "@/lib/format";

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

export type ExamResult = {
  id: string;
  exam_name: string;
  subject_name: string;
  date: string;
  marks_obtained: number;
  max_score: number;
  percentage: number;
  grade_letter: string;
  status: "pass" | "fail";
};

export type GpaProgressionPoint = { term: string; gpa: number };

export type StudentAcademicProfile = {
  examResults: ExamResult[];
  gpaProgression: GpaProgressionPoint[];
  currentGpa: number;
  gpaTrend: number;
  isSample: boolean;
};

const SAMPLE_EXAM_RESULTS: ExamResult[] = [
  { id: "sample-1", exam_name: "Mid-Term Exam", subject_name: "Mathematics", date: "2026-06-12", marks_obtained: 88, max_score: 100, percentage: 88, grade_letter: gradeLetter(88), status: "pass" },
  { id: "sample-2", exam_name: "Unit Test 3", subject_name: "Science", date: "2026-06-05", marks_obtained: 74, max_score: 80, percentage: 92.5, grade_letter: gradeLetter(92.5), status: "pass" },
  { id: "sample-3", exam_name: "Essay Assessment", subject_name: "English", date: "2026-05-22", marks_obtained: 42, max_score: 50, percentage: 84, grade_letter: gradeLetter(84), status: "pass" },
  { id: "sample-4", exam_name: "Pop Quiz 4", subject_name: "History", date: "2026-05-10", marks_obtained: 18, max_score: 25, percentage: 72, grade_letter: gradeLetter(72), status: "pass" },
  { id: "sample-5", exam_name: "Lab Practical", subject_name: "Science", date: "2026-04-28", marks_obtained: 29, max_score: 60, percentage: 48.3, grade_letter: gradeLetter(48.3), status: "fail" },
];

const SAMPLE_GPA_PROGRESSION: GpaProgressionPoint[] = [
  { term: "Feb", gpa: 3.2 },
  { term: "Mar", gpa: 3.35 },
  { term: "Apr", gpa: 3.5 },
  { term: "May", gpa: 3.65 },
  { term: "Jun", gpa: 3.85 },
];

const SAMPLE_ACADEMIC_PROFILE: StudentAcademicProfile = {
  examResults: SAMPLE_EXAM_RESULTS,
  gpaProgression: SAMPLE_GPA_PROGRESSION,
  currentGpa: 3.85,
  gpaTrend: 0.2,
  isSample: true,
};

const MONTH_TERM_FORMATTER = new Intl.DateTimeFormat("en-US", { month: "short", year: "2-digit" });

export async function getStudentAcademicProfile(studentId: string): Promise<StudentAcademicProfile> {
  if (!isValidUuid(studentId)) return SAMPLE_ACADEMIC_PROFILE;

  const supabase = createServiceRoleClient();
  const { data, error } = await supabase
    .from("grades")
    .select("id, assessment_name, score, max_score, date_recorded, subjects(name)")
    .eq("student_id", studentId)
    .order("date_recorded", { ascending: false });

  if (error) throw new Error(error.message);

  const rows = (data ?? []) as unknown as Array<{
    id: string;
    assessment_name: string;
    score: number;
    max_score: number;
    date_recorded: string;
    subjects: { name: string } | null;
  }>;

  if (rows.length === 0) return SAMPLE_ACADEMIC_PROFILE;

  const examResults: ExamResult[] = rows.map((row) => {
    const percentage = (row.score / row.max_score) * 100;
    return {
      id: row.id,
      exam_name: row.assessment_name,
      subject_name: row.subjects?.name ?? "Unknown Subject",
      date: row.date_recorded,
      marks_obtained: row.score,
      max_score: row.max_score,
      percentage,
      grade_letter: gradeLetter(percentage),
      status: percentage >= 50 ? "pass" : "fail",
    };
  });

  const byMonth = new Map<string, number[]>();
  for (const row of rows) {
    const key = row.date_recorded.slice(0, 7);
    const list = byMonth.get(key) ?? [];
    list.push((row.score / row.max_score) * 100);
    byMonth.set(key, list);
  }

  const gpaProgression: GpaProgressionPoint[] = Array.from(byMonth.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, percentages]) => {
      const avgPercentage = percentages.reduce((sum, p) => sum + p, 0) / percentages.length;
      return {
        term: MONTH_TERM_FORMATTER.format(new Date(`${key}-01T00:00:00`)),
        gpa: Number(percentageToGpa(avgPercentage).toFixed(2)),
      };
    });

  const overallPercentage =
    rows.reduce((sum, row) => sum + (row.score / row.max_score) * 100, 0) / rows.length;
  const currentGpa = Number(percentageToGpa(overallPercentage).toFixed(2));
  const gpaTrend =
    gpaProgression.length >= 2
      ? Number(
          (
            gpaProgression[gpaProgression.length - 1]!.gpa -
            gpaProgression[gpaProgression.length - 2]!.gpa
          ).toFixed(2)
        )
      : 0;

  return { examResults, gpaProgression, currentGpa, gpaTrend, isSample: false };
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
