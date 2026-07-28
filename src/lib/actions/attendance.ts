"use server";

import { revalidatePath } from "next/cache";
import { createServiceRoleClient } from "@/lib/supabase/server";
import type { Attendance, AttendanceStatus, AttendanceSummary } from "@/lib/supabase/types";
import { bulkAttendanceSchema, isValidUuid } from "@/lib/validation";
import type { ActionResult } from "@/lib/actions/types";

export async function listAttendanceByDate(date: string): Promise<Attendance[]> {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return [];

  const supabase = createServiceRoleClient();
  const { data, error } = await supabase
    .from("attendance")
    .select("*")
    .eq("date", date);

  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function bulkUpsertAttendance(input: unknown): Promise<ActionResult> {
  const parsed = bulkAttendanceSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const { date, status, student_ids } = parsed.data;

  try {
    const supabase = createServiceRoleClient();
    const { error } = await supabase
      .from("attendance")
      .upsert(
        student_ids.map((student_id) => ({ student_id, date, status })),
        { onConflict: "student_id,date" }
      );

    if (error) return { success: false, error: error.message };

    revalidatePath("/attendance");
    return { success: true, data: undefined };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Unexpected error" };
  }
}

export async function getStudentAttendanceSummary(
  studentId: string
): Promise<AttendanceSummary> {
  const supabase = createServiceRoleClient();
  const { data, error } = await supabase
    .from("attendance")
    .select("status")
    .eq("student_id", studentId);

  if (error) throw new Error(error.message);

  const rows = data ?? [];
  const total = rows.length;
  const present = rows.filter((r) => r.status === "present").length;
  const absent = rows.filter((r) => r.status === "absent").length;
  const late = rows.filter((r) => r.status === "late").length;
  const excused = rows.filter((r) => r.status === "excused").length;

  return {
    total,
    present,
    absent,
    late,
    excused,
    present_percentage: total === 0 ? 0 : (present / total) * 100,
  };
}

export type AttendanceDayLog = { date: string; status: AttendanceStatus };

export type StudentAttendanceProfile = {
  summary: AttendanceSummary;
  monthlyLog: AttendanceDayLog[];
  monthLabel: string;
  isSample: boolean;
};

const SAMPLE_MONTH_LABEL = "July 2026";

const SAMPLE_MONTHLY_LOG: AttendanceDayLog[] = Array.from({ length: 22 }, (_, i) => {
  const day = i + 1;
  const status: AttendanceStatus =
    day % 11 === 0 ? "absent" : day % 7 === 0 ? "late" : day % 13 === 0 ? "excused" : "present";
  return { date: `2026-07-${String(day).padStart(2, "0")}`, status };
});

const SAMPLE_ATTENDANCE_SUMMARY: AttendanceSummary = {
  total: 25,
  present: 23,
  absent: 1,
  late: 1,
  excused: 0,
  present_percentage: 92,
};

const SAMPLE_ATTENDANCE_PROFILE: StudentAttendanceProfile = {
  summary: SAMPLE_ATTENDANCE_SUMMARY,
  monthlyLog: SAMPLE_MONTHLY_LOG,
  monthLabel: SAMPLE_MONTH_LABEL,
  isSample: true,
};

const MONTH_LABEL_FORMATTER = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric" });

export async function getStudentAttendanceProfile(studentId: string): Promise<StudentAttendanceProfile> {
  if (!isValidUuid(studentId)) return SAMPLE_ATTENDANCE_PROFILE;

  const supabase = createServiceRoleClient();
  const { data, error } = await supabase
    .from("attendance")
    .select("date, status")
    .eq("student_id", studentId)
    .order("date", { ascending: true });

  if (error) throw new Error(error.message);

  const rows = (data ?? []) as Array<{ date: string; status: AttendanceStatus }>;
  if (rows.length === 0) return SAMPLE_ATTENDANCE_PROFILE;

  const total = rows.length;
  const present = rows.filter((r) => r.status === "present").length;
  const absent = rows.filter((r) => r.status === "absent").length;
  const late = rows.filter((r) => r.status === "late").length;
  const excused = rows.filter((r) => r.status === "excused").length;

  const summary: AttendanceSummary = {
    total,
    present,
    absent,
    late,
    excused,
    present_percentage: (present / total) * 100,
  };

  const monthKey = rows[rows.length - 1]!.date.slice(0, 7);
  const monthlyLog = rows
    .filter((r) => r.date.startsWith(monthKey))
    .map((r) => ({ date: r.date, status: r.status }));
  const monthLabel = MONTH_LABEL_FORMATTER.format(new Date(`${monthKey}-01T00:00:00`));

  return { summary, monthlyLog, monthLabel, isSample: false };
}
