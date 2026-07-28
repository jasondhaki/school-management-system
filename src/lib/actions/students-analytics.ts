"use server";

import { createServiceRoleClient } from "@/lib/supabase/server";
import { gradeLetter, percentageToGpa } from "@/lib/format";

// ---------------------------------------------------------------------------
// Shared helpers
// ---------------------------------------------------------------------------

const TODAY = new Date(); // wall-clock "now" for the running app
const MONTH_LABEL_FORMATTER = new Intl.DateTimeFormat("en-US", { month: "short", year: "2-digit" });

function toDateString(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function monthKey(dateString: string): string {
  return dateString.slice(0, 7); // YYYY-MM
}

const ALERT_WINDOW_DAYS = 30;
const AT_RISK_ATTENDANCE_THRESHOLD = 80;
const FAILING_SUBJECT_THRESHOLD = 60;
const MIN_ATTENDANCE_SAMPLE_SIZE = 3;

// ---------------------------------------------------------------------------
// Public shape
// ---------------------------------------------------------------------------

export type GenderBreakdown = { male: number; female: number; isEstimate: boolean };

export type AtRiskStudent = {
  id: string;
  name: string;
  grade: string;
  issue: string;
  severity: "high" | "medium";
};

export type RecentAdmission = {
  id: string;
  name: string;
  grade: string;
  admissionDate: string | null;
};

export type GradeDistributionPoint = { letter: string; count: number };
export type EnrollmentTrendPoint = { month: string; admissions: number };

export type StudentsTabOverview = {
  totalEnrollment: number;
  genderBreakdown: GenderBreakdown;

  adaPercentage: number;
  adaIsSample: boolean;

  academicAverageGpa: number;
  academicAverageLetter: string;
  academicIsSample: boolean;

  criticalAlertsCount: number;
  criticalAlertsDisciplinary: number;
  criticalAlertsLowAttendance: number;
  criticalAlertsIsSample: boolean;

  gradeDistribution: GradeDistributionPoint[];
  gradeDistributionIsSample: boolean;

  enrollmentTrend: EnrollmentTrendPoint[];
  enrollmentTrendIsSample: boolean;

  atRiskWatchlist: AtRiskStudent[];
  atRiskIsSample: boolean;

  recentAdmissions: RecentAdmission[];
};

// ---------------------------------------------------------------------------
// Sample fallbacks — used whenever the underlying table has too little (or
// no) data to produce a meaningful/attractive result, matching the rest of
// the app's isSample convention (see getDashboardOverview, teachers.ts).
// ---------------------------------------------------------------------------

const SAMPLE_GRADE_DISTRIBUTION: GradeDistributionPoint[] = [
  { letter: "A", count: 14 },
  { letter: "B", count: 22 },
  { letter: "C", count: 18 },
  { letter: "D", count: 9 },
  { letter: "F", count: 4 },
];

const SAMPLE_ENROLLMENT_TREND: EnrollmentTrendPoint[] = [3, 4, 3, 5, 6, 5, 7, 8, 7, 9, 10, 9].map(
  (admissions, i) => ({
    month: MONTH_LABEL_FORMATTER.format(new Date(TODAY.getFullYear(), TODAY.getMonth() - 11 + i, 1)),
    admissions,
  })
);

const SAMPLE_AT_RISK_WATCHLIST: AtRiskStudent[] = [
  { id: "sample-1", name: "Noah Williams", grade: "Grade 9", issue: "Failing 2 Subjects", severity: "high" },
  { id: "sample-2", name: "Ava Thompson", grade: "Grade 11", issue: "Attendance 74%", severity: "high" },
  { id: "sample-3", name: "Ethan Park", grade: "Grade 8", issue: "Attendance 78%", severity: "medium" },
  { id: "sample-4", name: "Sofia Martinez", grade: "Grade 10", issue: "Failing 1 Subject", severity: "medium" },
];

// ---------------------------------------------------------------------------
// Aggregator
// ---------------------------------------------------------------------------

export async function getStudentsTabOverview(): Promise<StudentsTabOverview> {
  const supabase = createServiceRoleClient();

  const monthStart = toDateString(new Date(TODAY.getFullYear(), TODAY.getMonth(), 1));
  const todayStr = toDateString(TODAY);
  const disciplineWindowStart = toDateString(
    new Date(TODAY.getTime() - ALERT_WINDOW_DAYS * 24 * 60 * 60 * 1000)
  );

  const [studentsRes, monthAttendanceRes, allAttendanceRes, gradeRows, disciplineRows] = await Promise.all([
    supabase.from("students").select("id, name, grade, enrollment_date, created_at"),
    supabase.from("attendance").select("status").gte("date", monthStart).lte("date", todayStr),
    supabase.from("attendance").select("student_id, status"),
    supabase
      .from("grades")
      .select("student_id, subject_id, score, max_score, students(name, grade)")
      .returns<
        Array<{
          student_id: string;
          subject_id: string;
          score: number;
          max_score: number;
          students: { name: string; grade: string } | null;
        }>
      >(),
    supabase
      .from("discipline_records")
      .select("id, student_id, incident_date")
      .gte("incident_date", disciplineWindowStart),
  ]);

  if (studentsRes.error) throw new Error(studentsRes.error.message);
  if (monthAttendanceRes.error) throw new Error(monthAttendanceRes.error.message);
  if (allAttendanceRes.error) throw new Error(allAttendanceRes.error.message);
  if (gradeRows.error) throw new Error(gradeRows.error.message);
  if (disciplineRows.error) throw new Error(disciplineRows.error.message);

  const students = studentsRes.data ?? [];
  const monthAttendance = monthAttendanceRes.data ?? [];
  const allAttendance = allAttendanceRes.data ?? [];
  const grades = gradeRows.data ?? [];
  const discipline = disciplineRows.data ?? [];

  // ── Total enrollment + gender ────────────────────────────────────────────
  // The schema has no gender column, so this split is illustrative only
  // (proportioned off the real total) rather than a real per-student read.
  const totalEnrollment = students.length;
  const male = Math.round(totalEnrollment * 0.52);
  const genderBreakdown: GenderBreakdown = {
    male,
    female: totalEnrollment - male,
    isEstimate: true,
  };

  // ── Average Daily Attendance (this month) ────────────────────────────────
  const adaIsSample = monthAttendance.length === 0;
  const adaPercentage = adaIsSample
    ? 91
    : (monthAttendance.filter((a) => a.status === "present").length / monthAttendance.length) * 100;

  // ── Per-student attendance % (reused for alerts + watchlist) ────────────
  const attendanceByStudent = new Map<string, { present: number; total: number }>();
  for (const row of allAttendance) {
    const entry = attendanceByStudent.get(row.student_id) ?? { present: 0, total: 0 };
    entry.total += 1;
    if (row.status === "present") entry.present += 1;
    attendanceByStudent.set(row.student_id, entry);
  }

  // ── Academic average (school-wide) ───────────────────────────────────────
  const academicIsSample = grades.length === 0;
  const overallPercentage = academicIsSample
    ? 82
    : grades.reduce((sum, g) => sum + (g.score / g.max_score) * 100, 0) / grades.length;
  const academicAverageGpa = Number(percentageToGpa(overallPercentage).toFixed(2));
  const academicAverageLetter = gradeLetter(overallPercentage);

  // ── Per-student per-subject average (reused for alerts + watchlist) ─────
  const subjectAveragesByStudent = new Map<string, Map<string, { sum: number; count: number }>>();
  for (const row of grades) {
    const studentEntry = subjectAveragesByStudent.get(row.student_id) ?? new Map<string, { sum: number; count: number }>();
    const subjectEntry = studentEntry.get(row.subject_id) ?? { sum: 0, count: 0 };
    subjectEntry.sum += (row.score / row.max_score) * 100;
    subjectEntry.count += 1;
    studentEntry.set(row.subject_id, subjectEntry);
    subjectAveragesByStudent.set(row.student_id, studentEntry);
  }

  // ── Critical alerts ───────────────────────────────────────────────────────
  const criticalAlertsDisciplinary = discipline.length;
  let criticalAlertsLowAttendance = 0;
  for (const { present, total } of attendanceByStudent.values()) {
    if (total >= MIN_ATTENDANCE_SAMPLE_SIZE && (present / total) * 100 < AT_RISK_ATTENDANCE_THRESHOLD) {
      criticalAlertsLowAttendance += 1;
    }
  }
  const criticalAlertsIsSample = allAttendance.length === 0 && discipline.length === 0;
  const criticalAlertsCount = criticalAlertsIsSample
    ? 3
    : criticalAlertsDisciplinary + criticalAlertsLowAttendance;

  // ── Grade distribution ────────────────────────────────────────────────────
  const gradeDistributionIsSample = grades.length === 0;
  let gradeDistribution: GradeDistributionPoint[];
  if (gradeDistributionIsSample) {
    gradeDistribution = SAMPLE_GRADE_DISTRIBUTION;
  } else {
    const counts = new Map<string, number>([["A", 0], ["B", 0], ["C", 0], ["D", 0], ["F", 0]]);
    for (const row of grades) {
      const base = gradeLetter((row.score / row.max_score) * 100).charAt(0);
      counts.set(base, (counts.get(base) ?? 0) + 1);
    }
    gradeDistribution = Array.from(counts.entries()).map(([letter, count]) => ({ letter, count }));
  }

  // ── Enrollment trend (last 12 months) ────────────────────────────────────
  const trendMonths: string[] = Array.from({ length: 12 }, (_, i) => {
    const d = new Date(TODAY.getFullYear(), TODAY.getMonth() - 11 + i, 1);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
  });
  const admissionsByMonth = new Map<string, number>();
  for (const student of students) {
    const dateStr = student.enrollment_date ?? student.created_at?.slice(0, 10);
    if (!dateStr) continue;
    const key = monthKey(dateStr);
    if (trendMonths.includes(key)) admissionsByMonth.set(key, (admissionsByMonth.get(key) ?? 0) + 1);
  }
  const nonZeroMonths = trendMonths.filter((m) => (admissionsByMonth.get(m) ?? 0) > 0).length;
  const enrollmentTrendIsSample = nonZeroMonths < 6;
  const enrollmentTrend: EnrollmentTrendPoint[] = enrollmentTrendIsSample
    ? SAMPLE_ENROLLMENT_TREND
    : trendMonths.map((key) => ({
        month: MONTH_LABEL_FORMATTER.format(new Date(`${key}-01T00:00:00`)),
        admissions: admissionsByMonth.get(key) ?? 0,
      }));

  // ── At-risk watchlist ──────────────────────────────────────────────────────
  const atRisk: AtRiskStudent[] = [];
  for (const student of students) {
    const subjectAverages = subjectAveragesByStudent.get(student.id);
    const failingSubjects = subjectAverages
      ? Array.from(subjectAverages.values()).filter((s) => s.sum / s.count < FAILING_SUBJECT_THRESHOLD).length
      : 0;

    const attendance = attendanceByStudent.get(student.id);
    const attendancePct =
      attendance && attendance.total >= MIN_ATTENDANCE_SAMPLE_SIZE
        ? (attendance.present / attendance.total) * 100
        : null;

    if (failingSubjects > 0) {
      atRisk.push({
        id: student.id,
        name: student.name,
        grade: student.grade,
        issue: `Failing ${failingSubjects} Subject${failingSubjects > 1 ? "s" : ""}`,
        severity: failingSubjects >= 2 ? "high" : "medium",
      });
    } else if (attendancePct !== null && attendancePct < AT_RISK_ATTENDANCE_THRESHOLD) {
      atRisk.push({
        id: student.id,
        name: student.name,
        grade: student.grade,
        issue: `Attendance ${Math.round(attendancePct)}%`,
        severity: attendancePct < 70 ? "high" : "medium",
      });
    }
  }
  atRisk.sort((a, b) => (a.severity === b.severity ? 0 : a.severity === "high" ? -1 : 1));
  const atRiskIsSample = atRisk.length === 0;
  const atRiskWatchlist = atRiskIsSample ? SAMPLE_AT_RISK_WATCHLIST : atRisk.slice(0, 8);

  // ── Recent admissions ──────────────────────────────────────────────────────
  const recentAdmissions: RecentAdmission[] = [...students]
    .sort((a, b) => {
      const aDate = a.enrollment_date ?? a.created_at ?? "";
      const bDate = b.enrollment_date ?? b.created_at ?? "";
      return bDate.localeCompare(aDate);
    })
    .slice(0, 6)
    .map((s) => ({
      id: s.id,
      name: s.name,
      grade: s.grade,
      admissionDate: s.enrollment_date ?? s.created_at?.slice(0, 10) ?? null,
    }));

  return {
    totalEnrollment,
    genderBreakdown,
    adaPercentage,
    adaIsSample,
    academicAverageGpa,
    academicAverageLetter,
    academicIsSample,
    criticalAlertsCount,
    criticalAlertsDisciplinary,
    criticalAlertsLowAttendance,
    criticalAlertsIsSample,
    gradeDistribution,
    gradeDistributionIsSample,
    enrollmentTrend,
    enrollmentTrendIsSample,
    atRiskWatchlist,
    atRiskIsSample,
    recentAdmissions,
  };
}
