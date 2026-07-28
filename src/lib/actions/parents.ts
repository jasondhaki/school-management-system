"use server";

import { createServiceRoleClient } from "@/lib/supabase/server";
import { isValidUuid } from "@/lib/validation";

// ---------------------------------------------------------------------------
// Attendance for the current calendar week (Mon → today), for the KPI row.
// ---------------------------------------------------------------------------

export type WeeklyAttendanceSnapshot = {
  presentDays: number;
  schoolDays: number;
  isSample: boolean;
};

const SAMPLE_WEEKLY_ATTENDANCE: WeeklyAttendanceSnapshot = {
  presentDays: 4,
  schoolDays: 5,
  isSample: true,
};

function toDateString(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function mondayOfWeek(date: Date): Date {
  const d = new Date(date);
  const day = d.getDay();
  const diff = (day === 0 ? -6 : 1) - day;
  d.setDate(d.getDate() + diff);
  return d;
}

export async function getWeeklyAttendanceSnapshot(studentId: string): Promise<WeeklyAttendanceSnapshot> {
  if (!isValidUuid(studentId)) return SAMPLE_WEEKLY_ATTENDANCE;

  const supabase = createServiceRoleClient();
  const now = new Date();
  const { data, error } = await supabase
    .from("attendance")
    .select("status")
    .eq("student_id", studentId)
    .gte("date", toDateString(mondayOfWeek(now)))
    .lte("date", toDateString(now));

  if (error) throw new Error(error.message);

  const rows = (data ?? []) as Array<{ status: string }>;
  if (rows.length === 0) return SAMPLE_WEEKLY_ATTENDANCE;

  return {
    presentDays: rows.filter((r) => r.status === "present" || r.status === "late").length,
    schoolDays: rows.length,
    isSample: false,
  };
}

// ---------------------------------------------------------------------------
// Homeroom teacher — no dedicated homeroom column exists, so it's derived as
// the teacher whose subject has recorded the most grades for this student.
// ---------------------------------------------------------------------------

export type HomeroomTeacherInfo = {
  id: string;
  name: string;
  role: string;
  department: string;
  email: string | null;
  phone: string | null;
  subjectName: string;
};

export type HomeroomTeacherResult = {
  teacher: HomeroomTeacherInfo;
  isSample: boolean;
};

const SAMPLE_HOMEROOM_TEACHER: HomeroomTeacherInfo = {
  id: "sample-homeroom-teacher",
  name: "Amara Okafor",
  role: "Teacher",
  department: "Mathematics",
  email: "amara.okafor@edudash.school",
  phone: "+1 (555) 019-2231",
  subjectName: "Mathematics",
};

type HomeroomGradeRow = {
  subject_id: string;
  subjects: {
    name: string;
    teacher_id: string | null;
    personnel: {
      id: string;
      name: string;
      role: string;
      department: string;
      email: string | null;
      phone: string | null;
    } | null;
  } | null;
};

export async function getHomeroomTeacher(studentId: string): Promise<HomeroomTeacherResult> {
  if (!isValidUuid(studentId)) return { teacher: SAMPLE_HOMEROOM_TEACHER, isSample: true };

  const supabase = createServiceRoleClient();
  const { data, error } = await supabase
    .from("grades")
    .select("subject_id, subjects(name, teacher_id, personnel(id, name, role, department, email, phone))")
    .eq("student_id", studentId);

  if (error) throw new Error(error.message);

  const rows = (data ?? []) as unknown as HomeroomGradeRow[];

  const frequency = new Map<string, { count: number; info: HomeroomTeacherInfo }>();
  for (const row of rows) {
    const teacherId = row.subjects?.teacher_id;
    const person = row.subjects?.personnel;
    if (!teacherId || !person) continue;

    const entry = frequency.get(teacherId) ?? {
      count: 0,
      info: {
        id: person.id,
        name: person.name,
        role: person.role,
        department: person.department,
        email: person.email,
        phone: person.phone,
        subjectName: row.subjects?.name ?? person.department,
      },
    };
    entry.count += 1;
    frequency.set(teacherId, entry);
  }

  if (frequency.size === 0) return { teacher: SAMPLE_HOMEROOM_TEACHER, isSample: true };

  const top = Array.from(frequency.values()).sort((a, b) => b.count - a.count)[0]!.info;
  return { teacher: top, isSample: false };
}
