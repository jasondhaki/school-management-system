"use server";

import { createServiceRoleClient } from "@/lib/supabase/server";
import { listRecentAnnouncements, getParentFacingAnnouncements } from "@/lib/actions/announcements";
import { GRADE_OPTIONS } from "@/lib/constants";
import type { AnnouncementWithAuthor } from "@/lib/supabase/types";

const MONTH_LABELS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

export type StatCard = {
  key: string;
  label: string;
  value: string;
  deltaLabel: string;
  deltaDirection: "up" | "down";
  accent: "teal" | "orange" | "blue" | "purple" | "green";
};

export type MonthlyFeePoint = { month: string; totalFee: number; collectedFee: number };
export type MonthlyIncomeExpensePoint = { month: string; income: number; expense: number };
export type UserOverviewSlice = { name: string; value: number };
export type AttendanceBreakdown = { present: number; absent: number; late: number; halfDay: number };

export type UpcomingEvent = {
  id: string;
  title: string;
  date: string;
  time: string;
  accent: "teal" | "orange" | "blue" | "purple" | "green";
  href: string;
};

export type LeaveRequest = {
  id: string;
  name: string;
  role: string;
  type: string;
  dateRange: string;
  status: "pending" | "approved" | "rejected";
};

export type LeaderboardEntry = {
  id: string;
  name: string;
  subtitle: string;
  badgeLabel: string;
};

function toDateString(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function isTeacherRole(role: string): boolean {
  return role.toLowerCase().includes("teach");
}

function isSameMonth(dateString: string | null, reference: Date): boolean {
  if (!dateString) return false;
  const d = new Date(`${dateString}T00:00:00`);
  if (Number.isNaN(d.getTime())) return false;
  return d.getFullYear() === reference.getFullYear() && d.getMonth() === reference.getMonth();
}

const MOCK_UPCOMING_EVENTS: UpcomingEvent[] = [
  { id: "evt-1", title: "Parent-Teacher Meeting", date: "Aug 3", time: "10:00 AM", accent: "teal", href: "/schedule" },
  { id: "evt-2", title: "Science Fair", date: "Aug 8", time: "9:00 AM", accent: "orange", href: "/schedule" },
  { id: "evt-3", title: "Sports Day", date: "Aug 15", time: "8:30 AM", accent: "blue", href: "/schedule" },
  { id: "evt-4", title: "Staff Meeting", date: "Aug 19", time: "3:30 PM", accent: "purple", href: "/schedule" },
  { id: "evt-5", title: "Mid-Term Exams Begin", date: "Aug 25", time: "9:00 AM", accent: "green", href: "/academics/gradebook" },
];

const MOCK_LEAVE_REQUESTS: LeaveRequest[] = [
  { id: "lv-1", name: "Amara Okafor", role: "Mathematics Teacher", type: "Sick Leave", dateRange: "Jul 29 – Jul 30", status: "pending" },
  { id: "lv-2", name: "Daniel Reyes", role: "PE Teacher", type: "Personal Leave", dateRange: "Aug 1", status: "approved" },
  { id: "lv-3", name: "Priya Nair", role: "Front Desk", type: "Casual Leave", dateRange: "Aug 4 – Aug 5", status: "pending" },
  { id: "lv-4", name: "Lucas Bianchi", role: "Science Teacher", type: "Conference", dateRange: "Aug 12", status: "rejected" },
];

const MOCK_TOP_TEACHERS: LeaderboardEntry[] = [
  { id: "t-1", name: "Amara Okafor", subtitle: "Mathematics", badgeLabel: "96%" },
  { id: "t-2", name: "Lucas Bianchi", subtitle: "Science", badgeLabel: "94%" },
  { id: "t-3", name: "Priya Nair", subtitle: "English", badgeLabel: "91%" },
  { id: "t-4", name: "Daniel Reyes", subtitle: "Physical Education", badgeLabel: "89%" },
  { id: "t-5", name: "Grace Kim", subtitle: "History", badgeLabel: "87%" },
];

const MOCK_TOP_STUDENTS: LeaderboardEntry[] = [
  { id: "s-1", name: "Emily Chen", subtitle: "Grade 10", badgeLabel: "98%" },
  { id: "s-2", name: "Noah Williams", subtitle: "Grade 9", badgeLabel: "95%" },
  { id: "s-3", name: "Sofia Martinez", subtitle: "Grade 11", badgeLabel: "93%" },
  { id: "s-4", name: "Ethan Park", subtitle: "Grade 8", badgeLabel: "91%" },
  { id: "s-5", name: "Ava Thompson", subtitle: "Grade 10", badgeLabel: "89%" },
];

const MOCK_ANNOUNCEMENTS: AnnouncementWithAuthor[] = [
  {
    id: "mock-a-1",
    title: "Fall term fee deadline",
    content: "Fees for the fall term are due by August 15th.",
    target_audience: "all",
    posted_by: null,
    author_name: "Front Office",
    created_at: new Date().toISOString(),
  },
  {
    id: "mock-a-2",
    title: "New library hours",
    content: "The library will now stay open until 6 PM on weekdays.",
    target_audience: "all",
    posted_by: null,
    author_name: "Librarian",
    created_at: new Date(Date.now() - 86400000).toISOString(),
  },
];

// ---------------------------------------------------------------------------
// Overview tab — high-level org snapshot + general charts.
// ---------------------------------------------------------------------------

export type OverviewDashboardData = {
  stats: StatCard[];
  userOverview: UserOverviewSlice[];
  newAdmissionsThisMonth: number;
  upcomingEvents: UpcomingEvent[];
  noticeBoard: AnnouncementWithAuthor[];
};

export async function getOverviewDashboardData(): Promise<OverviewDashboardData> {
  const supabase = createServiceRoleClient();
  const now = new Date();
  const today = toDateString(now);

  const [studentsRes, personnelRes, todayAttendanceRows, announcements] = await Promise.all([
    supabase.from("students").select("id, created_at, enrollment_date"),
    supabase.from("personnel").select("id, role, created_at"),
    supabase.from("attendance").select("status").eq("date", today),
    listRecentAnnouncements(4).catch(() => [] as AnnouncementWithAuthor[]),
  ]);

  const students = studentsRes.data ?? [];
  const personnel = personnelRes.data ?? [];
  const todayAttendance = todayAttendanceRows.data ?? [];

  const totalStudents = students.length;
  const teachers = personnel.filter((p) => isTeacherRole(p.role));
  const totalTeachers = teachers.length;
  const totalStaff = personnel.length - totalTeachers;

  const newStudentsThisMonth = students.filter(
    (s) => isSameMonth(s.enrollment_date, now) || isSameMonth(s.created_at?.slice(0, 10) ?? null, now)
  ).length;

  const attendanceTodayTotal = todayAttendance.length;
  const attendanceTodayPresent = todayAttendance.filter((a) => a.status === "present").length;
  const attendanceTodayPct =
    attendanceTodayTotal === 0 ? 87 : Math.round((attendanceTodayPresent / attendanceTodayTotal) * 100);

  const stats: StatCard[] = [
    {
      key: "students",
      label: "Total Students",
      value: totalStudents.toLocaleString(),
      deltaLabel: `+${newStudentsThisMonth} This Month`,
      deltaDirection: "up",
      accent: "teal",
    },
    {
      key: "teachers",
      label: "Total Teachers",
      value: totalTeachers.toLocaleString(),
      deltaLabel: "Across all departments",
      deltaDirection: "up",
      accent: "blue",
    },
    {
      key: "staff",
      label: "Support Staff",
      value: totalStaff.toLocaleString(),
      deltaLabel: totalStaff > 0 ? "Active" : "No staff yet",
      deltaDirection: "up",
      accent: "purple",
    },
    {
      key: "attendance",
      label: "Attendance Today",
      value: `${attendanceTodayPct}%`,
      deltaLabel: "Present",
      deltaDirection: "up",
      accent: "green",
    },
  ];

  const userOverview: UserOverviewSlice[] =
    totalStudents + personnel.length > 0
      ? [
          { name: "Students", value: totalStudents },
          { name: "Teachers", value: totalTeachers },
          { name: "Staff", value: totalStaff },
        ]
      : [
          { name: "Students", value: 60 },
          { name: "Teachers", value: 30 },
          { name: "Staff", value: 10 },
        ];

  return {
    stats,
    userOverview,
    newAdmissionsThisMonth: newStudentsThisMonth,
    upcomingEvents: MOCK_UPCOMING_EVENTS,
    noticeBoard: announcements.length > 0 ? announcements : MOCK_ANNOUNCEMENTS,
  };
}

// ---------------------------------------------------------------------------
// Students tab — enrollment trends, grade distribution, attendance, top
// performers.
// ---------------------------------------------------------------------------

export type EnrollmentTrendPoint = { month: string; newStudents: number };
export type GradeDistributionSlice = { grade: string; students: number };

export type StudentsDashboardData = {
  totalStudents: number;
  newStudentsThisMonth: number;
  attendance: AttendanceBreakdown;
  enrollmentTrend: EnrollmentTrendPoint[];
  gradeDistribution: GradeDistributionSlice[];
  topStudents: LeaderboardEntry[];
};

const MOCK_ENROLLMENT_TREND: EnrollmentTrendPoint[] = MONTH_LABELS.map((month, i) => ({
  month,
  newStudents: 4 + Math.round(Math.sin(i / 2) * 3 + i * 0.4),
}));

const MOCK_GRADE_DISTRIBUTION: GradeDistributionSlice[] = [
  { grade: "Grade 8", students: 18 },
  { grade: "Grade 9", students: 24 },
  { grade: "Grade 10", students: 22 },
  { grade: "Grade 11", students: 19 },
  { grade: "Grade 12", students: 15 },
];

export async function getStudentsDashboardData(): Promise<StudentsDashboardData> {
  const supabase = createServiceRoleClient();
  const now = new Date();

  const [studentsRes, attendanceRows, gradeRows] = await Promise.all([
    supabase.from("students").select("id, grade, created_at, enrollment_date"),
    supabase.from("attendance").select("status"),
    supabase
      .from("grades")
      .select("student_id, score, max_score, students(name, grade)"),
  ]);

  const students = studentsRes.data ?? [];
  const attendance = attendanceRows.data ?? [];
  const grades = (gradeRows.data ?? []) as unknown as Array<{
    student_id: string;
    score: number;
    max_score: number;
    students: { name: string; grade: string } | null;
  }>;

  const totalStudents = students.length;
  const newStudentsThisMonth = students.filter(
    (s) => isSameMonth(s.enrollment_date, now) || isSameMonth(s.created_at?.slice(0, 10) ?? null, now)
  ).length;

  const attendanceTotal = attendance.length;
  const attendanceSummary: AttendanceBreakdown =
    attendanceTotal === 0
      ? { present: 87, absent: 40, late: 20, halfDay: 20 }
      : {
          present: Math.round((attendance.filter((a) => a.status === "present").length / attendanceTotal) * 100),
          absent: Math.round((attendance.filter((a) => a.status === "absent").length / attendanceTotal) * 100),
          late: Math.round((attendance.filter((a) => a.status === "late").length / attendanceTotal) * 100),
          halfDay: Math.round((attendance.filter((a) => a.status === "excused").length / attendanceTotal) * 100),
        };

  const enrollmentByMonth = new Map<number, number>();
  for (const s of students) {
    const dateString = s.enrollment_date ?? s.created_at?.slice(0, 10) ?? null;
    if (!dateString) continue;
    const d = new Date(`${dateString}T00:00:00`);
    if (Number.isNaN(d.getTime()) || d.getFullYear() !== now.getFullYear()) continue;
    enrollmentByMonth.set(d.getMonth(), (enrollmentByMonth.get(d.getMonth()) ?? 0) + 1);
  }
  const enrollmentTrend: EnrollmentTrendPoint[] =
    totalStudents > 0
      ? MONTH_LABELS.map((month, i) => ({ month, newStudents: enrollmentByMonth.get(i) ?? 0 }))
      : MOCK_ENROLLMENT_TREND;

  const gradeCounts = new Map<string, number>();
  for (const s of students) {
    gradeCounts.set(s.grade, (gradeCounts.get(s.grade) ?? 0) + 1);
  }
  const gradeDistribution: GradeDistributionSlice[] =
    totalStudents > 0
      ? Array.from(gradeCounts.entries())
          .map(([grade, count]) => ({ grade, students: count }))
          .sort((a, b) => {
            const ai = GRADE_OPTIONS.indexOf(a.grade);
            const bi = GRADE_OPTIONS.indexOf(b.grade);
            if (ai === -1 && bi === -1) return a.grade.localeCompare(b.grade);
            if (ai === -1) return 1;
            if (bi === -1) return -1;
            return ai - bi;
          })
      : MOCK_GRADE_DISTRIBUTION;

  const studentAverages = new Map<string, { name: string; grade: string; percentages: number[] }>();
  for (const row of grades) {
    if (!row.students) continue;
    const entry = studentAverages.get(row.student_id) ?? {
      name: row.students.name,
      grade: row.students.grade,
      percentages: [],
    };
    entry.percentages.push((row.score / row.max_score) * 100);
    studentAverages.set(row.student_id, entry);
  }
  const topStudents: LeaderboardEntry[] =
    studentAverages.size > 0
      ? Array.from(studentAverages.entries())
          .map(([id, { name, grade, percentages }]) => ({
            id,
            name,
            subtitle: `Grade ${grade}`,
            avg: percentages.reduce((sum, p) => sum + p, 0) / percentages.length,
          }))
          .sort((a, b) => b.avg - a.avg)
          .slice(0, 5)
          .map((s) => ({ id: s.id, name: s.name, subtitle: s.subtitle, badgeLabel: `${Math.round(s.avg)}%` }))
      : MOCK_TOP_STUDENTS;

  return {
    totalStudents,
    newStudentsThisMonth,
    attendance: attendanceSummary,
    enrollmentTrend,
    gradeDistribution,
    topStudents,
  };
}

// ---------------------------------------------------------------------------
// Personnel tab — teacher workloads, leave summaries, top performers.
// ---------------------------------------------------------------------------

export type TeacherWorkloadBar = { teacherName: string; weeklyHours: number; classCount: number };

export type PersonnelDashboardData = {
  totalTeachers: number;
  totalStaff: number;
  newTeachersThisMonth: number;
  workload: TeacherWorkloadBar[];
  leaveRequests: LeaveRequest[];
  topTeachers: LeaderboardEntry[];
};

const MOCK_WORKLOAD: TeacherWorkloadBar[] = [
  { teacherName: "Amara Okafor", weeklyHours: 22, classCount: 5 },
  { teacherName: "Lucas Bianchi", weeklyHours: 20, classCount: 4 },
  { teacherName: "Priya Nair", weeklyHours: 18, classCount: 4 },
  { teacherName: "Daniel Reyes", weeklyHours: 16, classCount: 3 },
  { teacherName: "Grace Kim", weeklyHours: 15, classCount: 3 },
];

function timeRangeToHours(start: string, end: string): number {
  const [startHour, startMinute] = start.slice(0, 5).split(":").map(Number);
  const [endHour, endMinute] = end.slice(0, 5).split(":").map(Number);
  const minutes = endHour! * 60 + endMinute! - (startHour! * 60 + startMinute!);
  return Math.max(0, minutes) / 60;
}

export async function getPersonnelDashboardData(): Promise<PersonnelDashboardData> {
  const supabase = createServiceRoleClient();
  const now = new Date();

  const [personnelRes, timetableRows, gradeRows] = await Promise.all([
    supabase.from("personnel").select("id, name, role, created_at"),
    supabase.from("timetables").select("teacher_id, start_time, end_time"),
    supabase
      .from("grades")
      .select("student_id, score, max_score, subjects(name, teacher_id, personnel(name))"),
  ]);

  const personnel = personnelRes.data ?? [];
  const timetables = (timetableRows.data ?? []) as Array<{
    teacher_id: string | null;
    start_time: string;
    end_time: string;
  }>;
  const grades = (gradeRows.data ?? []) as unknown as Array<{
    student_id: string;
    score: number;
    max_score: number;
    subjects: { name: string; teacher_id: string | null; personnel: { name: string } | null } | null;
  }>;

  const teachers = personnel.filter((p) => isTeacherRole(p.role));
  const totalTeachers = teachers.length;
  const totalStaff = personnel.length - totalTeachers;
  const newTeachersThisMonth = teachers.filter((p) => isSameMonth(p.created_at?.slice(0, 10) ?? null, now)).length;

  const workloadByTeacher = new Map<string, { hours: number; classes: Set<string> }>();
  for (const row of timetables) {
    if (!row.teacher_id) continue;
    const entry = workloadByTeacher.get(row.teacher_id) ?? { hours: 0, classes: new Set<string>() };
    entry.hours += timeRangeToHours(row.start_time, row.end_time);
    workloadByTeacher.set(row.teacher_id, entry);
  }

  const workload: TeacherWorkloadBar[] =
    workloadByTeacher.size > 0
      ? Array.from(workloadByTeacher.entries())
          .map(([teacherId, { hours, classes }]) => ({
            teacherName: teachers.find((t) => t.id === teacherId)?.name ?? "Unknown Teacher",
            weeklyHours: Number(hours.toFixed(1)),
            classCount: classes.size,
          }))
          .sort((a, b) => b.weeklyHours - a.weeklyHours)
          .slice(0, 8)
      : MOCK_WORKLOAD;

  const teacherAverages = new Map<string, { name: string; subjects: Set<string>; percentages: number[] }>();
  for (const row of grades) {
    const teacherId = row.subjects?.teacher_id;
    const teacherName = row.subjects?.personnel?.name;
    if (!teacherId || !teacherName) continue;
    const entry = teacherAverages.get(teacherId) ?? { name: teacherName, subjects: new Set<string>(), percentages: [] };
    if (row.subjects?.name) entry.subjects.add(row.subjects.name);
    entry.percentages.push((row.score / row.max_score) * 100);
    teacherAverages.set(teacherId, entry);
  }
  const topTeachers: LeaderboardEntry[] =
    teacherAverages.size > 0
      ? Array.from(teacherAverages.entries())
          .map(([id, { name, subjects, percentages }]) => ({
            id,
            name,
            subtitle: Array.from(subjects).join(", "),
            avg: percentages.reduce((sum, p) => sum + p, 0) / percentages.length,
          }))
          .sort((a, b) => b.avg - a.avg)
          .slice(0, 5)
          .map((t) => ({ id: t.id, name: t.name, subtitle: t.subtitle, badgeLabel: `${Math.round(t.avg)}%` }))
      : MOCK_TOP_TEACHERS;

  return {
    totalTeachers,
    totalStaff,
    newTeachersThisMonth,
    workload,
    leaveRequests: MOCK_LEAVE_REQUESTS,
    topTeachers,
  };
}

// ---------------------------------------------------------------------------
// Parents tab — financial summaries + parent-facing engagement surface.
// ---------------------------------------------------------------------------

export type ParentsDashboardData = {
  revenueByMonth: MonthlyFeePoint[];
  incomeExpenseByMonth: MonthlyIncomeExpensePoint[];
  feeCollectedThisMonth: number;
  pendingFees: number;
  pendingInvoiceCount: number;
  paymentsThisMonthCount: number;
  noticeBoard: AnnouncementWithAuthor[];
};

const MOCK_REVENUE: MonthlyFeePoint[] = MONTH_LABELS.map((month, i) => ({
  month,
  totalFee: 18000 + i * 900 + (i % 3 === 0 ? 1200 : 0),
  collectedFee: 14000 + i * 800 + (i % 4 === 0 ? 900 : 0),
}));

const EXPENSE_RATIOS = [0.62, 0.58, 0.66, 0.6, 0.64, 0.7, 0.57, 0.61, 0.65, 0.59, 0.63, 0.68];

export async function getParentsDashboardData(): Promise<ParentsDashboardData> {
  const supabase = createServiceRoleClient();
  const now = new Date();
  const yearStart = `${now.getFullYear()}-01-01`;
  const yearEnd = `${now.getFullYear()}-12-31`;

  const [invoiceRows, paymentRows, announcements] = await Promise.all([
    supabase.from("invoices").select("amount_due, due_date, status").gte("due_date", yearStart).lte("due_date", yearEnd),
    supabase.from("payments").select("amount_paid, payment_date").gte("payment_date", yearStart).lte("payment_date", yearEnd),
    getParentFacingAnnouncements(4).catch(() => [] as AnnouncementWithAuthor[]),
  ]);

  const invoices = invoiceRows.data ?? [];
  const payments = paymentRows.data ?? [];

  const feeCollectedThisMonth = payments
    .filter((p) => isSameMonth(p.payment_date, now))
    .reduce((sum, p) => sum + Number(p.amount_paid), 0);

  const pendingInvoices = invoices.filter((inv) => inv.status !== "paid");
  const pendingFees = pendingInvoices.reduce((sum, inv) => sum + Number(inv.amount_due), 0);

  const paymentsThisMonthCount = payments.filter((p) => isSameMonth(p.payment_date, now)).length;

  const invoicesByMonth = new Map<number, number>();
  for (const inv of invoices) {
    const month = Number(inv.due_date.slice(5, 7)) - 1;
    invoicesByMonth.set(month, (invoicesByMonth.get(month) ?? 0) + Number(inv.amount_due));
  }
  const paymentsByMonth = new Map<number, number>();
  for (const p of payments) {
    const month = Number(p.payment_date.slice(5, 7)) - 1;
    paymentsByMonth.set(month, (paymentsByMonth.get(month) ?? 0) + Number(p.amount_paid));
  }

  const hasRealRevenueData = invoices.length > 0 || payments.length > 0;
  const revenueByMonth: MonthlyFeePoint[] = hasRealRevenueData
    ? MONTH_LABELS.map((month, i) => ({
        month,
        totalFee: Math.round(invoicesByMonth.get(i) ?? 0),
        collectedFee: Math.round(paymentsByMonth.get(i) ?? 0),
      }))
    : MOCK_REVENUE;

  const incomeExpenseByMonth: MonthlyIncomeExpensePoint[] = revenueByMonth.map((point, i) => ({
    month: point.month,
    income: point.collectedFee,
    expense: Math.round(point.collectedFee * EXPENSE_RATIOS[i]!),
  }));

  return {
    revenueByMonth,
    incomeExpenseByMonth,
    feeCollectedThisMonth,
    pendingFees,
    pendingInvoiceCount: pendingInvoices.length,
    paymentsThisMonthCount,
    noticeBoard: announcements.length > 0 ? announcements : MOCK_ANNOUNCEMENTS,
  };
}
