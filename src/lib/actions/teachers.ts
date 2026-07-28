"use server";

import { createServiceRoleClient } from "@/lib/supabase/server";
import { isValidUuid } from "@/lib/validation";
import { DAY_OF_WEEK_OPTIONS } from "@/lib/constants";
import { percentageToGpa } from "@/lib/format";

// ---------------------------------------------------------------------------
// Classes taught (derived from subjects.teacher_id + grades, since the schema
// has no dedicated class/section table — a "class" is the grade level of the
// students enrolled in a subject this teacher owns).
// ---------------------------------------------------------------------------

export type TeacherClassSummary = {
  subjectId: string;
  subjectName: string;
  className: string;
  studentCount: number;
  averagePercentage: number | null;
};

export type TeacherClassesResult = { items: TeacherClassSummary[]; isSample: boolean };

const SAMPLE_CLASSES: TeacherClassSummary[] = [
  { subjectId: "sample-subject-1", subjectName: "Physics", className: "Class 9-A Physics", studentCount: 32, averagePercentage: 78.4 },
  { subjectId: "sample-subject-2", subjectName: "Physics", className: "Class 10-B Physics", studentCount: 29, averagePercentage: 82.1 },
];

export async function getTeacherClasses(teacherId: string): Promise<TeacherClassesResult> {
  if (!isValidUuid(teacherId)) return { items: SAMPLE_CLASSES, isSample: true };

  const supabase = createServiceRoleClient();
  const { data: subjects, error: subjectsError } = await supabase
    .from("subjects")
    .select("id, name")
    .eq("teacher_id", teacherId);

  if (subjectsError) throw new Error(subjectsError.message);

  const subjectRows = (subjects ?? []) as Array<{ id: string; name: string }>;
  if (subjectRows.length === 0) return { items: SAMPLE_CLASSES, isSample: true };

  const subjectIds = subjectRows.map((s) => s.id);
  const { data: gradeRows, error: gradesError } = await supabase
    .from("grades")
    .select("subject_id, student_id, score, max_score, students(grade)")
    .in("subject_id", subjectIds);

  if (gradesError) throw new Error(gradesError.message);

  const rows = (gradeRows ?? []) as unknown as Array<{
    subject_id: string;
    student_id: string;
    score: number;
    max_score: number;
    students: { grade: string } | null;
  }>;

  const items: TeacherClassSummary[] = subjectRows.map((subject) => {
    const subjectGrades = rows.filter((r) => r.subject_id === subject.id);
    const studentIds = new Set(subjectGrades.map((r) => r.student_id));

    const gradeLevelCounts = new Map<string, number>();
    for (const row of subjectGrades) {
      const level = row.students?.grade ?? "Unassigned";
      gradeLevelCounts.set(level, (gradeLevelCounts.get(level) ?? 0) + 1);
    }
    const dominantGradeLevel = Array.from(gradeLevelCounts.entries()).sort(
      (a, b) => b[1] - a[1]
    )[0]?.[0];

    const averagePercentage = subjectGrades.length
      ? subjectGrades.reduce((sum, r) => sum + (r.score / r.max_score) * 100, 0) /
        subjectGrades.length
      : null;

    return {
      subjectId: subject.id,
      subjectName: subject.name,
      className: dominantGradeLevel ? `${dominantGradeLevel} · ${subject.name}` : subject.name,
      studentCount: studentIds.size,
      averagePercentage: averagePercentage === null ? null : Number(averagePercentage.toFixed(1)),
    };
  });

  return { items, isSample: false };
}

// ---------------------------------------------------------------------------
// Students enrolled in a given class (subject), with latest mark % and a
// per-subject GPA-style figure derived from their average percentage.
// ---------------------------------------------------------------------------

export type TeacherClassStudent = {
  studentId: string;
  studentName: string;
  latestMarkPercentage: number | null;
  latestAssessmentName: string | null;
  cgpa: number;
};

export type TeacherClassStudentsResult = { items: TeacherClassStudent[]; isSample: boolean };

const SAMPLE_CLASS_STUDENTS: Record<string, TeacherClassStudent[]> = {
  "sample-subject-1": [
    { studentId: "sample-a", studentName: "Ava Thompson", latestMarkPercentage: 91, latestAssessmentName: "Unit Test 4", cgpa: 3.64 },
    { studentId: "sample-b", studentName: "Liam Carter", latestMarkPercentage: 74, latestAssessmentName: "Unit Test 4", cgpa: 2.96 },
    { studentId: "sample-c", studentName: "Sophia Nguyen", latestMarkPercentage: 88, latestAssessmentName: "Lab Practical", cgpa: 3.52 },
    { studentId: "sample-d", studentName: "Noah Patel", latestMarkPercentage: 65, latestAssessmentName: "Unit Test 4", cgpa: 2.6 },
  ],
  "sample-subject-2": [
    { studentId: "sample-e", studentName: "Emma Rodriguez", latestMarkPercentage: 95, latestAssessmentName: "Mid-Term Exam", cgpa: 3.8 },
    { studentId: "sample-f", studentName: "Mason Lee", latestMarkPercentage: 80, latestAssessmentName: "Mid-Term Exam", cgpa: 3.2 },
    { studentId: "sample-g", studentName: "Isabella Garcia", latestMarkPercentage: 72, latestAssessmentName: "Mid-Term Exam", cgpa: 2.88 },
  ],
};

export async function getTeacherClassStudents(subjectId: string): Promise<TeacherClassStudentsResult> {
  if (!isValidUuid(subjectId)) {
    return { items: SAMPLE_CLASS_STUDENTS[subjectId] ?? [], isSample: true };
  }

  const supabase = createServiceRoleClient();
  const { data, error } = await supabase
    .from("grades")
    .select("student_id, score, max_score, date_recorded, assessment_name, students(name)")
    .eq("subject_id", subjectId)
    .order("date_recorded", { ascending: false });

  if (error) throw new Error(error.message);

  const rows = (data ?? []) as unknown as Array<{
    student_id: string;
    score: number;
    max_score: number;
    date_recorded: string;
    assessment_name: string;
    students: { name: string } | null;
  }>;

  const byStudent = new Map<string, typeof rows>();
  for (const row of rows) {
    const list = byStudent.get(row.student_id) ?? [];
    list.push(row);
    byStudent.set(row.student_id, list);
  }

  const items: TeacherClassStudent[] = Array.from(byStudent.entries())
    .map(([studentId, studentRows]) => {
      const latest = studentRows[0]!; // rows are already ordered by date_recorded desc
      const averagePercentage =
        studentRows.reduce((sum, r) => sum + (r.score / r.max_score) * 100, 0) / studentRows.length;

      return {
        studentId,
        studentName: latest.students?.name ?? "Unknown Student",
        latestMarkPercentage: Number(((latest.score / latest.max_score) * 100).toFixed(1)),
        latestAssessmentName: latest.assessment_name,
        cgpa: Number(percentageToGpa(averagePercentage).toFixed(2)),
      };
    })
    .sort((a, b) => a.studentName.localeCompare(b.studentName));

  return { items, isSample: false };
}

// ---------------------------------------------------------------------------
// Workload analytics: average score per subject taught, for the Recharts bar.
// ---------------------------------------------------------------------------

export type SubjectAverageBar = { subjectName: string; averagePercentage: number; studentCount: number };
export type TeacherWorkloadResult = { items: SubjectAverageBar[]; isSample: boolean };

const SAMPLE_WORKLOAD: SubjectAverageBar[] = [
  { subjectName: "Physics", averagePercentage: 78.4, studentCount: 61 },
  { subjectName: "Astronomy Elective", averagePercentage: 85.2, studentCount: 18 },
  { subjectName: "Applied Sciences", averagePercentage: 71.6, studentCount: 24 },
];

export async function getTeacherWorkloadAnalytics(teacherId: string): Promise<TeacherWorkloadResult> {
  if (!isValidUuid(teacherId)) return { items: SAMPLE_WORKLOAD, isSample: true };

  const supabase = createServiceRoleClient();
  const { data: subjects, error: subjectsError } = await supabase
    .from("subjects")
    .select("id, name")
    .eq("teacher_id", teacherId);

  if (subjectsError) throw new Error(subjectsError.message);

  const subjectRows = (subjects ?? []) as Array<{ id: string; name: string }>;
  if (subjectRows.length === 0) return { items: SAMPLE_WORKLOAD, isSample: true };

  const subjectIds = subjectRows.map((s) => s.id);
  const { data: gradeRows, error: gradesError } = await supabase
    .from("grades")
    .select("subject_id, student_id, score, max_score")
    .in("subject_id", subjectIds);

  if (gradesError) throw new Error(gradesError.message);

  const rows = (gradeRows ?? []) as Array<{
    subject_id: string;
    student_id: string;
    score: number;
    max_score: number;
  }>;

  if (rows.length === 0) return { items: SAMPLE_WORKLOAD, isSample: true };

  const items: SubjectAverageBar[] = subjectRows.map((subject) => {
    const subjectGrades = rows.filter((r) => r.subject_id === subject.id);
    const studentIds = new Set(subjectGrades.map((r) => r.student_id));
    const average = subjectGrades.length
      ? subjectGrades.reduce((sum, r) => sum + (r.score / r.max_score) * 100, 0) / subjectGrades.length
      : 0;

    return {
      subjectName: subject.name,
      averagePercentage: Number(average.toFixed(1)),
      studentCount: studentIds.size,
    };
  });

  return { items, isSample: false };
}

// ---------------------------------------------------------------------------
// Operational KPI overview for the hero section's metric cards.
// ---------------------------------------------------------------------------

export type TeacherOverview = {
  totalStudents: number;
  weeklyClassHours: number;
  weeklyClassCount: number;
  avgPassRate: number;
  ungradedExamsPending: number;
  isSample: boolean;
};

const SAMPLE_OVERVIEW: TeacherOverview = {
  totalStudents: 140,
  weeklyClassHours: 18,
  weeklyClassCount: 24,
  avgPassRate: 88,
  ungradedExamsPending: 2,
  isSample: true,
};

function timeRangeToHours(start: string, end: string): number {
  const [startHour, startMinute] = start.slice(0, 5).split(":").map(Number);
  const [endHour, endMinute] = end.slice(0, 5).split(":").map(Number);
  const minutes = endHour! * 60 + endMinute! - (startHour! * 60 + startMinute!);
  return Math.max(0, minutes) / 60;
}

export async function getTeacherOverview(teacherId: string): Promise<TeacherOverview> {
  if (!isValidUuid(teacherId)) return SAMPLE_OVERVIEW;

  const supabase = createServiceRoleClient();

  const [{ data: subjects, error: subjectsError }, { data: timetableRows, error: timetableError }] =
    await Promise.all([
      supabase.from("subjects").select("id").eq("teacher_id", teacherId),
      supabase.from("timetables").select("start_time, end_time").eq("teacher_id", teacherId),
    ]);

  if (subjectsError) throw new Error(subjectsError.message);
  if (timetableError) throw new Error(timetableError.message);

  const subjectIds = ((subjects ?? []) as Array<{ id: string }>).map((s) => s.id);
  const timetables = (timetableRows ?? []) as Array<{ start_time: string; end_time: string }>;

  if (subjectIds.length === 0 && timetables.length === 0) return SAMPLE_OVERVIEW;

  let totalStudents = 0;
  let avgPassRate = SAMPLE_OVERVIEW.avgPassRate;

  if (subjectIds.length > 0) {
    const { data: gradeRows, error: gradesError } = await supabase
      .from("grades")
      .select("student_id, score, max_score")
      .in("subject_id", subjectIds);

    if (gradesError) throw new Error(gradesError.message);

    const grades = (gradeRows ?? []) as Array<{ student_id: string; score: number; max_score: number }>;
    totalStudents = new Set(grades.map((g) => g.student_id)).size;

    if (grades.length > 0) {
      const passCount = grades.filter((g) => (g.score / g.max_score) * 100 >= 50).length;
      avgPassRate = Number(((passCount / grades.length) * 100).toFixed(0));
    }
  }

  const weeklyClassCount = timetables.length;
  const weeklyClassHours = Number(
    timetables.reduce((sum, t) => sum + timeRangeToHours(t.start_time, t.end_time), 0).toFixed(1)
  );

  return {
    totalStudents,
    weeklyClassHours,
    weeklyClassCount,
    avgPassRate,
    // No assignment/exam-scheduling table exists to track grading status,
    // so this KPI is always illustrative.
    ungradedExamsPending: SAMPLE_OVERVIEW.ungradedExamsPending,
    isSample: subjectIds.length === 0,
  };
}

// ---------------------------------------------------------------------------
// Today's teaching schedule (sidebar timeline).
// ---------------------------------------------------------------------------

export type TeacherScheduleStatus = "completed" | "in-progress" | "upcoming";

export type TeacherScheduleItem = {
  id: string;
  subjectName: string;
  roomNumber: string;
  startTime: string;
  endTime: string;
  status: TeacherScheduleStatus;
};

export type TeacherScheduleResult = { items: TeacherScheduleItem[]; isSample: boolean };

const SAMPLE_TEACHER_SCHEDULE: Array<Omit<TeacherScheduleItem, "id" | "status">> = [
  { subjectName: "Physics — Class 9-A", roomNumber: "Lab 2", startTime: "08:00", endTime: "08:45" },
  { subjectName: "Physics — Class 10-B", roomNumber: "Lab 2", startTime: "09:40", endTime: "10:25" },
  { subjectName: "Physics — Class 11-A", roomNumber: "Room 214", startTime: "11:35", endTime: "12:20" },
  { subjectName: "Staff Meeting", roomNumber: "Conference Room", startTime: "14:00", endTime: "14:30" },
];

function toHm(time: string): string {
  return time.slice(0, 5);
}

function computeScheduleStatus(start: string, end: string, nowHm: string): TeacherScheduleStatus {
  if (nowHm < start) return "upcoming";
  if (nowHm > end) return "completed";
  return "in-progress";
}

function sampleTeacherSchedule(nowHm: string): TeacherScheduleResult {
  return {
    isSample: true,
    items: SAMPLE_TEACHER_SCHEDULE.map((item, i) => ({
      id: `sample-${i}`,
      ...item,
      status: computeScheduleStatus(item.startTime, item.endTime, nowHm),
    })),
  };
}

export async function getTeacherSchedule(teacherId: string): Promise<TeacherScheduleResult> {
  const now = new Date();
  const nowHm = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;

  if (!isValidUuid(teacherId)) return sampleTeacherSchedule(nowHm);

  const weekdayName = new Intl.DateTimeFormat("en-US", { weekday: "long" }).format(now);
  if (!(DAY_OF_WEEK_OPTIONS as readonly string[]).includes(weekdayName)) return sampleTeacherSchedule(nowHm);

  const supabase = createServiceRoleClient();
  const { data, error } = await supabase
    .from("timetables")
    .select("id, start_time, end_time, room_number, subjects(name)")
    .eq("teacher_id", teacherId)
    .eq("day_of_week", weekdayName)
    .order("start_time", { ascending: true });

  if (error) throw new Error(error.message);

  const rows = (data ?? []) as unknown as Array<{
    id: string;
    start_time: string;
    end_time: string;
    room_number: string;
    subjects: { name: string } | null;
  }>;

  if (rows.length === 0) return sampleTeacherSchedule(nowHm);

  return {
    isSample: false,
    items: rows.map((row) => ({
      id: row.id,
      subjectName: row.subjects?.name ?? "Unknown Subject",
      roomNumber: row.room_number,
      startTime: toHm(row.start_time),
      endTime: toHm(row.end_time),
      status: computeScheduleStatus(toHm(row.start_time), toHm(row.end_time), nowHm),
    })),
  };
}

// ---------------------------------------------------------------------------
// Leave requests — no leave_requests table exists in the schema yet, so this
// is always sample data (mirrors getStudentLeaveRequests).
// ---------------------------------------------------------------------------

export type TeacherLeaveStatus = "pending" | "approved" | "rejected";

export type TeacherLeaveRequest = {
  id: string;
  leaveType: string;
  dateRange: string;
  status: TeacherLeaveStatus;
  reason: string | null;
};

export type TeacherLeaveRequestsResult = { items: TeacherLeaveRequest[]; isSample: boolean };

const SAMPLE_TEACHER_LEAVE_REQUESTS: TeacherLeaveRequest[] = [
  { id: "leave-1", leaveType: "Sick Leave", dateRange: "May 14", status: "approved", reason: "Flu recovery" },
  { id: "leave-2", leaveType: "Personal Leave", dateRange: "Jun 2 – Jun 3", status: "approved", reason: "Family event" },
  { id: "leave-3", leaveType: "Conference", dateRange: "Jul 20 – Jul 22", status: "pending", reason: "Physics teaching symposium" },
  { id: "leave-4", leaveType: "Sick Leave", dateRange: "Mar 9", status: "rejected", reason: "Overlaps with mid-terms" },
];

/** No leave_requests table exists in the schema yet, so this is always sample data. */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export async function getTeacherLeaveRequests(teacherId: string): Promise<TeacherLeaveRequestsResult> {
  return { items: SAMPLE_TEACHER_LEAVE_REQUESTS, isSample: true };
}

// ---------------------------------------------------------------------------
// Documents & payroll — no documents/payroll tables exist in the schema yet,
// so this is always sample data.
// ---------------------------------------------------------------------------

export type TeacherCertification = { id: string; name: string; issuedBy: string; issuedDate: string };
export type TeacherPayslip = { id: string; month: string; netPay: number };
export type TeacherContract = { type: string; startDate: string; renewalDate: string };

export type TeacherDocuments = {
  certifications: TeacherCertification[];
  contract: TeacherContract;
  payslips: TeacherPayslip[];
  isSample: boolean;
};

const SAMPLE_TEACHER_DOCUMENTS: TeacherDocuments = {
  certifications: [
    { id: "cert-1", name: "M.Sc. Physics", issuedBy: "State University", issuedDate: "2019-06-15" },
    { id: "cert-2", name: "Certified Secondary Educator", issuedBy: "State Board of Education", issuedDate: "2020-01-10" },
  ],
  contract: { type: "Full-Time", startDate: "2021-08-01", renewalDate: "2027-08-01" },
  payslips: [
    { id: "pay-1", month: "June 2026", netPay: 3420 },
    { id: "pay-2", month: "May 2026", netPay: 3420 },
    { id: "pay-3", month: "April 2026", netPay: 3350 },
  ],
  isSample: true,
};

/** No documents/payroll tables exist in the schema yet, so this is always sample data. */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export async function getTeacherDocuments(teacherId: string): Promise<TeacherDocuments> {
  return SAMPLE_TEACHER_DOCUMENTS;
}
