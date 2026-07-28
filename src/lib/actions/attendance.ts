"use server";

import { revalidatePath } from "next/cache";
import { createServiceRoleClient } from "@/lib/supabase/server";
import type { Attendance, AttendanceSummary } from "@/lib/supabase/types";
import { bulkAttendanceSchema } from "@/lib/validation";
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
