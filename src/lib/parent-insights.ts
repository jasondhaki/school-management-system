import { gradeLetter } from "@/lib/format";
import type {
  DisciplineRecordWithReporter,
  InvoiceWithPayments,
  StudentFinanceSummary,
  SubjectAverage,
} from "@/lib/supabase/types";
import type { AttendanceDayLog } from "@/lib/actions/attendance";
import type { ExamResult, StudentAcademicProfile } from "@/lib/actions/grades";

// ---------------------------------------------------------------------------
// Academic standing KPI — letter grade + trend, derived from the same exam
// results and GPA progression already computed for the academics tab.
// ---------------------------------------------------------------------------

export type AcademicStanding = {
  letter: string;
  averagePercentage: number;
  trendDirection: "up" | "down" | "flat";
  trendLabel: string;
  isSample: boolean;
};

export function buildAcademicStanding(profile: StudentAcademicProfile): AcademicStanding {
  const averagePercentage =
    profile.examResults.length > 0
      ? profile.examResults.reduce((sum, r) => sum + r.percentage, 0) / profile.examResults.length
      : (profile.currentGpa / 4) * 100;

  const trendDirection: AcademicStanding["trendDirection"] =
    profile.gpaTrend > 0 ? "up" : profile.gpaTrend < 0 ? "down" : "flat";

  const trendLabel =
    trendDirection === "flat"
      ? "Steady vs last term"
      : `${trendDirection === "up" ? "+" : ""}${profile.gpaTrend.toFixed(2)} GPA vs last term`;

  return {
    letter: gradeLetter(averagePercentage),
    averagePercentage,
    trendDirection,
    trendLabel,
    isSample: profile.isSample,
  };
}

// ---------------------------------------------------------------------------
// Financial status KPI + action card — the nearest unpaid or partially paid
// invoice, or a cleared state when nothing is outstanding.
// ---------------------------------------------------------------------------

export type FinancialStatus =
  | { cleared: true }
  | { cleared: false; invoice: InvoiceWithPayments };

const SHORT_DATE_FORMATTER = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });

export function formatShortDate(value: string): string {
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return SHORT_DATE_FORMATTER.format(date);
}

export function buildFinancialStatus(financeSummary: StudentFinanceSummary): FinancialStatus {
  const unpaid = financeSummary.invoices
    .filter((inv) => inv.status !== "paid" && inv.balance > 0)
    .sort((a, b) => a.due_date.localeCompare(b.due_date));

  if (unpaid.length === 0) return { cleared: true };
  return { cleared: false, invoice: unpaid[0]! };
}

// ---------------------------------------------------------------------------
// Active alerts KPI — no assignments/notices table exists, so this is
// proxied from subjects trending below a passing average and discipline
// incidents logged in the last 30 days.
// ---------------------------------------------------------------------------

export type ActiveAlerts = {
  count: number;
  label: string;
  severity: "success" | "warning" | "destructive";
  isSample: boolean;
};

const ALERT_WINDOW_DAYS = 30;

export function buildActiveAlerts(
  subjectAverages: SubjectAverage[],
  disciplineRecords: DisciplineRecordWithReporter[]
): ActiveAlerts {
  const atRiskSubjects = subjectAverages.filter((s) => s.average_percentage < 60);

  const cutoff = Date.now() - ALERT_WINDOW_DAYS * 24 * 60 * 60 * 1000;
  const recentDiscipline = disciplineRecords.filter(
    (r) => new Date(`${r.incident_date}T00:00:00`).getTime() >= cutoff
  );

  const count = atRiskSubjects.length + recentDiscipline.length;
  const isSample = subjectAverages.length === 0 && disciplineRecords.length === 0;

  if (atRiskSubjects.length > 0) {
    return {
      count,
      label: `${atRiskSubjects.length} Subject${atRiskSubjects.length > 1 ? "s" : ""} Below 60%`,
      severity: "destructive",
      isSample,
    };
  }

  if (recentDiscipline.length > 0) {
    return {
      count,
      label: `${recentDiscipline.length} Recent Discipline Notice${recentDiscipline.length > 1 ? "s" : ""}`,
      severity: "warning",
      isSample,
    };
  }

  return { count: 0, label: "No Active Alerts", severity: "success", isSample };
}

// ---------------------------------------------------------------------------
// Unified activity feed — merges attendance, grades, and discipline records
// into one chronological timeline.
// ---------------------------------------------------------------------------

export type ActivityEntry = {
  id: string;
  date: string;
  kind: "attendance" | "grade" | "discipline";
  title: string;
  description: string | null;
  badgeLabel: string;
  badgeVariant: "success" | "warning" | "destructive" | "outline" | "secondary";
};

const SAMPLE_ACTIVITY_FEED: ActivityEntry[] = [
  { id: "sample-1", date: "2026-07-24", kind: "grade", title: "Scored 95% on Physics Quiz", description: "Physics", badgeLabel: "Grade", badgeVariant: "success" },
  { id: "sample-2", date: "2026-07-23", kind: "attendance", title: "Marked Present", description: null, badgeLabel: "Attendance", badgeVariant: "success" },
  { id: "sample-3", date: "2026-07-21", kind: "discipline", title: "Outstanding class participation", description: "Consistently helps peers during group work", badgeLabel: "Discipline", badgeVariant: "warning" },
  { id: "sample-4", date: "2026-07-20", kind: "attendance", title: "Marked Late", description: null, badgeLabel: "Attendance", badgeVariant: "warning" },
  { id: "sample-5", date: "2026-07-17", kind: "grade", title: "Scored 82% on Algebra Unit Test", description: "Mathematics", badgeLabel: "Grade", badgeVariant: "success" },
];

const ATTENDANCE_BADGE: Record<string, ActivityEntry["badgeVariant"]> = {
  present: "success",
  late: "warning",
  absent: "destructive",
  excused: "outline",
};

export function buildActivityFeed(
  attendanceLog: AttendanceDayLog[],
  examResults: ExamResult[],
  disciplineRecords: DisciplineRecordWithReporter[],
  limit = 10
): { items: ActivityEntry[]; isSample: boolean } {
  const entries: ActivityEntry[] = [];

  for (const day of attendanceLog.slice(-6)) {
    entries.push({
      id: `attendance-${day.date}`,
      date: day.date,
      kind: "attendance",
      title: `Marked ${day.status.charAt(0).toUpperCase()}${day.status.slice(1)}`,
      description: null,
      badgeLabel: "Attendance",
      badgeVariant: ATTENDANCE_BADGE[day.status] ?? "outline",
    });
  }

  for (const exam of examResults.slice(0, 6)) {
    entries.push({
      id: `grade-${exam.id}`,
      date: exam.date,
      kind: "grade",
      title: `Scored ${exam.percentage.toFixed(0)}% on ${exam.exam_name}`,
      description: exam.subject_name,
      badgeLabel: "Grade",
      badgeVariant: exam.status === "pass" ? "success" : "destructive",
    });
  }

  for (const record of disciplineRecords.slice(0, 6)) {
    entries.push({
      id: `discipline-${record.id}`,
      date: record.incident_date,
      kind: "discipline",
      title: record.title,
      description: record.description ?? record.action_taken,
      badgeLabel: "Discipline",
      badgeVariant: "warning",
    });
  }

  if (entries.length === 0) return { items: SAMPLE_ACTIVITY_FEED, isSample: true };

  entries.sort((a, b) => b.date.localeCompare(a.date));
  return { items: entries.slice(0, limit), isSample: false };
}
