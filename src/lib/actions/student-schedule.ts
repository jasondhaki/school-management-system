"use server";

import { createServiceRoleClient } from "@/lib/supabase/server";
import { isValidUuid } from "@/lib/validation";
import { DAY_OF_WEEK_OPTIONS } from "@/lib/constants";

export type ScheduleStatus = "completed" | "in-progress" | "upcoming";

export type ScheduleItem = {
  id: string;
  subject_name: string;
  teacher_name: string | null;
  start_time: string;
  end_time: string;
  room_number: string;
  status: ScheduleStatus;
};

export type StudentScheduleResult = { items: ScheduleItem[]; isSample: boolean };

const SAMPLE_SCHEDULE_TEMPLATE: Omit<ScheduleItem, "id" | "status">[] = [
  { subject_name: "Mathematics", teacher_name: "Amara Okafor", start_time: "08:00", end_time: "08:45", room_number: "Room 104" },
  { subject_name: "English Language", teacher_name: "Priya Nair", start_time: "08:50", end_time: "09:35", room_number: "Room 210" },
  { subject_name: "Science", teacher_name: "Lucas Bianchi", start_time: "09:40", end_time: "10:25", room_number: "Lab 3" },
  { subject_name: "Physical Education", teacher_name: "Daniel Reyes", start_time: "10:45", end_time: "11:30", room_number: "Gymnasium" },
  { subject_name: "History", teacher_name: "Grace Kim", start_time: "11:35", end_time: "12:20", room_number: "Room 118" },
];

function toHm(time: string): string {
  return time.slice(0, 5);
}

function computeStatus(start: string, end: string, nowHm: string): ScheduleStatus {
  if (nowHm < start) return "upcoming";
  if (nowHm > end) return "completed";
  return "in-progress";
}

function sampleSchedule(nowHm: string): StudentScheduleResult {
  return {
    isSample: true,
    items: SAMPLE_SCHEDULE_TEMPLATE.map((item, i) => ({
      id: `sample-${i}`,
      ...item,
      status: computeStatus(item.start_time, item.end_time, nowHm),
    })),
  };
}

/**
 * Subjects aren't linked to a grade level in the schema, so a student's real
 * timetable is derived transitively: the subjects they have grades in ->
 * today's timetable rows for those subjects.
 */
export async function getStudentTodaySchedule(studentId: string): Promise<StudentScheduleResult> {
  const now = new Date();
  const nowHm = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;

  if (!isValidUuid(studentId)) return sampleSchedule(nowHm);

  const weekdayName = new Intl.DateTimeFormat("en-US", { weekday: "long" }).format(now);
  if (!(DAY_OF_WEEK_OPTIONS as readonly string[]).includes(weekdayName)) return sampleSchedule(nowHm);

  const supabase = createServiceRoleClient();
  const { data: gradeRows, error: gradeError } = await supabase
    .from("grades")
    .select("subject_id")
    .eq("student_id", studentId);

  if (gradeError) throw new Error(gradeError.message);

  const subjectIds = Array.from(new Set((gradeRows ?? []).map((r) => r.subject_id)));
  if (subjectIds.length === 0) return sampleSchedule(nowHm);

  const { data: timetableRows, error: timetableError } = await supabase
    .from("timetables")
    .select("id, start_time, end_time, room_number, subjects(name), personnel(name)")
    .in("subject_id", subjectIds)
    .eq("day_of_week", weekdayName)
    .order("start_time", { ascending: true });

  if (timetableError) throw new Error(timetableError.message);

  const rows = (timetableRows ?? []) as unknown as Array<{
    id: string;
    start_time: string;
    end_time: string;
    room_number: string;
    subjects: { name: string } | null;
    personnel: { name: string } | null;
  }>;

  if (rows.length === 0) return sampleSchedule(nowHm);

  return {
    isSample: false,
    items: rows.map((row) => ({
      id: row.id,
      subject_name: row.subjects?.name ?? "Unknown Subject",
      teacher_name: row.personnel?.name ?? null,
      start_time: toHm(row.start_time),
      end_time: toHm(row.end_time),
      room_number: row.room_number,
      status: computeStatus(toHm(row.start_time), toHm(row.end_time), nowHm),
    })),
  };
}

export type LeaveRequestStatus = "pending" | "approved" | "rejected";

export type StudentLeaveRequest = {
  id: string;
  type: string;
  dateRange: string;
  status: LeaveRequestStatus;
};

export type StudentLeaveRequestsResult = { items: StudentLeaveRequest[]; isSample: boolean };

const SAMPLE_LEAVE_REQUESTS: StudentLeaveRequest[] = [
  { id: "leave-1", type: "Medical Leave", dateRange: "Oct 12", status: "approved" },
  { id: "leave-2", type: "Family Function", dateRange: "Nov 3 – Nov 4", status: "approved" },
  { id: "leave-3", type: "Dental Appointment", dateRange: "Dec 1", status: "pending" },
];

/** No leave_requests table exists yet in the schema, so this is always sample data. */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export async function getStudentLeaveRequests(studentId: string): Promise<StudentLeaveRequestsResult> {
  return { items: SAMPLE_LEAVE_REQUESTS, isSample: true };
}
