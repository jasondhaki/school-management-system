import { AlertTriangle, CalendarCheck, GraduationCap, Users } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { ACCENT_STYLES } from "@/components/edudash/theme";
import type { StudentsTabOverview } from "@/lib/actions/students-analytics";

export function StudentsTabKpiRow({ overview }: { overview: StudentsTabOverview }) {
  const { genderBreakdown, totalEnrollment } = overview;
  const malePct = totalEnrollment === 0 ? 0 : Math.round((genderBreakdown.male / totalEnrollment) * 100);
  const femalePct = 100 - malePct;

  const hasAlerts = overview.criticalAlertsCount > 0;

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <Card className={cn("gap-3 rounded-2xl border border-slate-100 bg-gradient-to-br p-5 shadow-sm ring-0", ACCENT_STYLES.blue.gradient)}>
        <span className={cn("flex size-10 items-center justify-center rounded-full", ACCENT_STYLES.blue.badge)}>
          <Users className="size-5" />
        </span>
        <div className="flex flex-col gap-1">
          <span className="text-sm text-slate-500">Total Enrollment</span>
          <span className="font-heading text-2xl font-bold text-slate-800">{totalEnrollment}</span>
        </div>
        <span className="text-xs text-slate-500">
          {malePct}% Male &middot; {femalePct}% Female
        </span>
      </Card>

      <Card className={cn("gap-3 rounded-2xl border border-slate-100 bg-gradient-to-br p-5 shadow-sm ring-0", ACCENT_STYLES.teal.gradient)}>
        <span className={cn("flex size-10 items-center justify-center rounded-full", ACCENT_STYLES.teal.badge)}>
          <CalendarCheck className="size-5" />
        </span>
        <div className="flex flex-col gap-1">
          <span className="text-sm text-slate-500">Average Daily Attendance</span>
          <span className="font-heading text-2xl font-bold text-slate-800">{overview.adaPercentage.toFixed(1)}%</span>
        </div>
        <span className="text-xs text-slate-500">This month, school-wide</span>
      </Card>

      <Card className={cn("gap-3 rounded-2xl border border-slate-100 bg-gradient-to-br p-5 shadow-sm ring-0", ACCENT_STYLES.purple.gradient)}>
        <span className={cn("flex size-10 items-center justify-center rounded-full", ACCENT_STYLES.purple.badge)}>
          <GraduationCap className="size-5" />
        </span>
        <div className="flex flex-col gap-1">
          <span className="text-sm text-slate-500">Academic Average</span>
          <span className="font-heading text-2xl font-bold text-slate-800">
            {overview.academicAverageLetter} &middot; {overview.academicAverageGpa.toFixed(2)} GPA
          </span>
        </div>
        <span className="text-xs text-slate-500">School-wide CGPA</span>
      </Card>

      <Card className="gap-3 rounded-2xl border border-rose-100 bg-gradient-to-br from-rose-500/15 via-rose-500/5 to-transparent p-5 shadow-sm ring-0">
        <span className="flex size-10 items-center justify-center rounded-full bg-rose-500/15 text-rose-600">
          <AlertTriangle className="size-5" />
        </span>
        <div className="flex flex-col gap-1">
          <span className="text-sm text-slate-500">Critical Alerts</span>
          <span className="font-heading text-2xl font-bold text-rose-600">{overview.criticalAlertsCount}</span>
        </div>
        <Badge variant={hasAlerts ? "destructive" : "success"}>
          {hasAlerts
            ? `${overview.criticalAlertsDisciplinary} disciplinary · ${overview.criticalAlertsLowAttendance} attendance`
            : "All clear"}
        </Badge>
      </Card>
    </div>
  );
}
