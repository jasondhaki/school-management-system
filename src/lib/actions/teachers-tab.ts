"use server";

import { createServiceRoleClient } from "@/lib/supabase/server";

export type WorkloadByDepartmentPoint = { department: string; avgWeeklyHours: number };
export type PerformanceByDepartmentPoint = { department: string; avgGrade: number };

export type TeacherWatchlistRow = {
  teacherId: string;
  teacherName: string;
  department: string;
  pendingGrades: number;
};

export type CoverageStatus = "Covered" | "Needs Substitute" | "Pending Confirmation";

export type CoverageRow = {
  id: string;
  absentTeacher: string;
  classPeriod: string;
  substituteAssigned: string | null;
  status: CoverageStatus;
};

export type TeachersTabKpis = {
  totalInstructionalStaff: number;
  avgWeeklyWorkloadHours: number;
  substituteRequirements: number;
  gradingBacklog: number;
  isWorkloadSample: boolean;
};

export type TeachersTabData = {
  kpis: TeachersTabKpis;
  workloadByDepartment: WorkloadByDepartmentPoint[];
  performanceByDepartment: PerformanceByDepartmentPoint[];
  isPerformanceSample: boolean;
  watchlist: TeacherWatchlistRow[];
  coverage: CoverageRow[];
  availableSubstitutes: string[];
};

function isTeacherRole(role: string): boolean {
  return role.toLowerCase().includes("teach");
}

function timeRangeToHours(start: string, end: string): number {
  const [startHour, startMinute] = start.slice(0, 5).split(":").map(Number);
  const [endHour, endMinute] = end.slice(0, 5).split(":").map(Number);
  const minutes = endHour! * 60 + endMinute! - (startHour! * 60 + startMinute!);
  return Math.max(0, minutes) / 60;
}

/**
 * Deterministic pseudo-random int in [min, max] seeded from a teacher id.
 * No assignments/exam-scheduling table exists to track grading status, so
 * per-teacher backlog counts are always illustrative (mirrors the
 * ungradedExamsPending KPI in lib/actions/teachers.ts).
 */
function seededBacklog(id: string, min: number, max: number): number {
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  }
  return min + (hash % (max - min + 1));
}

const SAMPLE_WORKLOAD_BY_DEPARTMENT: WorkloadByDepartmentPoint[] = [
  { department: "Math", avgWeeklyHours: 24 },
  { department: "Science", avgWeeklyHours: 27 },
  { department: "English", avgWeeklyHours: 21 },
  { department: "Arts", avgWeeklyHours: 15 },
  { department: "Physical Education", avgWeeklyHours: 18 },
];

const SAMPLE_PERFORMANCE_BY_DEPARTMENT: PerformanceByDepartmentPoint[] = [
  { department: "Math", avgGrade: 78 },
  { department: "Science", avgGrade: 82 },
  { department: "English", avgGrade: 85 },
  { department: "Arts", avgGrade: 90 },
  { department: "Physical Education", avgGrade: 88 },
];

const SAMPLE_WATCHLIST: TeacherWatchlistRow[] = [
  { teacherId: "sample-1", teacherName: "Amara Okafor", department: "Math", pendingGrades: 145 },
  { teacherId: "sample-2", teacherName: "Lucas Bianchi", department: "Science", pendingGrades: 98 },
  { teacherId: "sample-3", teacherName: "Priya Nair", department: "English", pendingGrades: 62 },
];

/**
 * No personnel attendance/leave or substitute-coverage table exists in the
 * schema yet, so today's absences and coverage assignments are always
 * illustrative (mirrors the sample fallbacks in lib/actions/teachers.ts).
 * Names reuse the same demo personas as lib/actions/dashboard.ts so the
 * mock data tells a consistent story across the app.
 */
const SAMPLE_COVERAGE: CoverageRow[] = [
  {
    id: "cov-1",
    absentTeacher: "Amara Okafor",
    classPeriod: "Period 2 · Algebra II",
    substituteAssigned: "Grace Kim",
    status: "Covered",
  },
  {
    id: "cov-2",
    absentTeacher: "Lucas Bianchi",
    classPeriod: "Period 4 · Biology Lab",
    substituteAssigned: null,
    status: "Needs Substitute",
  },
  {
    id: "cov-3",
    absentTeacher: "Priya Nair",
    classPeriod: "Period 1 · English Literature",
    substituteAssigned: "Daniel Reyes",
    status: "Pending Confirmation",
  },
];

export async function getTeachersTabData(): Promise<TeachersTabData> {
  const supabase = createServiceRoleClient();

  const [personnelRes, subjectsRes, timetablesRes, gradesRes] = await Promise.all([
    supabase.from("personnel").select("id, name, role, department"),
    supabase.from("subjects").select("id, teacher_id"),
    supabase.from("timetables").select("teacher_id, start_time, end_time"),
    supabase.from("grades").select("subject_id, score, max_score"),
  ]);

  if (personnelRes.error) throw new Error(personnelRes.error.message);
  if (subjectsRes.error) throw new Error(subjectsRes.error.message);
  if (timetablesRes.error) throw new Error(timetablesRes.error.message);
  if (gradesRes.error) throw new Error(gradesRes.error.message);

  const personnel = (personnelRes.data ?? []) as Array<{
    id: string;
    name: string;
    role: string;
    department: string;
  }>;
  const subjects = (subjectsRes.data ?? []) as Array<{ id: string; teacher_id: string | null }>;
  const timetables = (timetablesRes.data ?? []) as Array<{
    teacher_id: string | null;
    start_time: string;
    end_time: string;
  }>;
  const grades = (gradesRes.data ?? []) as Array<{ subject_id: string; score: number; max_score: number }>;

  const teachers = personnel.filter((p) => isTeacherRole(p.role));
  const teacherById = new Map(teachers.map((t) => [t.id, t]));

  // --- Weekly workload hours per teacher, derived from real timetable rows ---
  const hoursByTeacher = new Map<string, number>();
  for (const row of timetables) {
    if (!row.teacher_id || !teacherById.has(row.teacher_id)) continue;
    const hours = timeRangeToHours(row.start_time, row.end_time);
    hoursByTeacher.set(row.teacher_id, (hoursByTeacher.get(row.teacher_id) ?? 0) + hours);
  }

  const hoursByDepartment = new Map<string, { totalHours: number; teacherCount: number }>();
  for (const teacher of teachers) {
    const hours = hoursByTeacher.get(teacher.id);
    if (hours === undefined) continue;
    const entry = hoursByDepartment.get(teacher.department) ?? { totalHours: 0, teacherCount: 0 };
    entry.totalHours += hours;
    entry.teacherCount += 1;
    hoursByDepartment.set(teacher.department, entry);
  }

  const isWorkloadSample = hoursByDepartment.size === 0;
  const workloadByDepartment: WorkloadByDepartmentPoint[] = isWorkloadSample
    ? SAMPLE_WORKLOAD_BY_DEPARTMENT
    : Array.from(hoursByDepartment.entries()).map(([department, { totalHours, teacherCount }]) => ({
        department,
        avgWeeklyHours: Number((totalHours / teacherCount).toFixed(1)),
      }));

  const avgWeeklyWorkloadHours = isWorkloadSample
    ? Number(
        (
          SAMPLE_WORKLOAD_BY_DEPARTMENT.reduce((sum, d) => sum + d.avgWeeklyHours, 0) /
          SAMPLE_WORKLOAD_BY_DEPARTMENT.length
        ).toFixed(1)
      )
    : Number(
        (Array.from(hoursByTeacher.values()).reduce((sum, h) => sum + h, 0) / hoursByTeacher.size).toFixed(1)
      );

  // --- Department performance, derived from real grades -> subjects -> teacher -> department ---
  const subjectTeacher = new Map(subjects.map((s) => [s.id, s.teacher_id]));
  const percentagesByDepartment = new Map<string, number[]>();
  for (const g of grades) {
    const teacherId = subjectTeacher.get(g.subject_id);
    if (!teacherId) continue;
    const teacher = teacherById.get(teacherId);
    if (!teacher) continue;
    const list = percentagesByDepartment.get(teacher.department) ?? [];
    list.push((g.score / g.max_score) * 100);
    percentagesByDepartment.set(teacher.department, list);
  }

  const isPerformanceSample = percentagesByDepartment.size === 0;
  const performanceByDepartment: PerformanceByDepartmentPoint[] = isPerformanceSample
    ? SAMPLE_PERFORMANCE_BY_DEPARTMENT
    : Array.from(percentagesByDepartment.entries()).map(([department, percentages]) => ({
        department,
        avgGrade: Number((percentages.reduce((sum, p) => sum + p, 0) / percentages.length).toFixed(1)),
      }));

  // --- Grading & performance watchlist (backlog counts are illustrative, see seededBacklog) ---
  const watchlist: TeacherWatchlistRow[] =
    teachers.length > 0
      ? teachers
          .map((t) => ({
            teacherId: t.id,
            teacherName: t.name,
            department: t.department,
            pendingGrades: seededBacklog(t.id, 5, 165),
          }))
          .sort((a, b) => b.pendingGrades - a.pendingGrades)
          .slice(0, 6)
      : SAMPLE_WATCHLIST;

  const gradingBacklog =
    teachers.length > 0
      ? teachers.reduce((sum, t) => sum + seededBacklog(t.id, 5, 165), 0)
      : SAMPLE_WATCHLIST.reduce((sum, t) => sum + t.pendingGrades, 0);

  return {
    kpis: {
      totalInstructionalStaff: teachers.length,
      avgWeeklyWorkloadHours,
      substituteRequirements: SAMPLE_COVERAGE.filter((c) => c.status !== "Covered").length,
      gradingBacklog,
      isWorkloadSample,
    },
    workloadByDepartment,
    performanceByDepartment,
    isPerformanceSample,
    watchlist,
    coverage: SAMPLE_COVERAGE,
    availableSubstitutes: teachers.map((t) => t.name).sort((a, b) => a.localeCompare(b)),
  };
}
