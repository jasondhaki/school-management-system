import { CalendarCheck, GraduationCap, Minus, TrendingDown, TrendingUp, Wallet, BellRing, CheckCircle2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { formatShortDate, type AcademicStanding, type ActiveAlerts, type FinancialStatus } from "@/lib/parent-insights";
import type { WeeklyAttendanceSnapshot } from "@/lib/actions/parents";

const SEVERITY_TEXT: Record<ActiveAlerts["severity"], string> = {
  success: "text-emerald-600",
  warning: "text-amber-600",
  destructive: "text-rose-600",
};

function KpiCard({
  label,
  icon: Icon,
  children,
}: {
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  children: React.ReactNode;
}) {
  return (
    <Card className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-slate-500">{label}</span>
        <Icon className="size-4 text-slate-400" />
      </div>
      <div className="mt-2 flex flex-col gap-2">{children}</div>
    </Card>
  );
}

export function ParentKpiRow({
  weeklyAttendance,
  academicStanding,
  financialStatus,
  activeAlerts,
}: {
  weeklyAttendance: WeeklyAttendanceSnapshot;
  academicStanding: AcademicStanding;
  financialStatus: FinancialStatus;
  activeAlerts: ActiveAlerts;
}) {
  const attendancePct =
    weeklyAttendance.schoolDays === 0 ? 0 : (weeklyAttendance.presentDays / weeklyAttendance.schoolDays) * 100;

  const TrendIcon = academicStanding.trendDirection === "up" ? TrendingUp : academicStanding.trendDirection === "down" ? TrendingDown : Minus;
  const trendColor =
    academicStanding.trendDirection === "up"
      ? "text-emerald-600"
      : academicStanding.trendDirection === "down"
        ? "text-rose-600"
        : "text-slate-400";

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <KpiCard label="Attendance This Week" icon={CalendarCheck}>
        <span className="text-2xl font-semibold text-slate-900">
          {weeklyAttendance.presentDays}/{weeklyAttendance.schoolDays} Days Present
        </span>
        <Progress value={attendancePct} className="h-1.5" />
      </KpiCard>

      <KpiCard label="Current Academic Standing" icon={GraduationCap}>
        <span className="text-2xl font-semibold text-slate-900">{academicStanding.letter} Average</span>
        <span className={cn("flex items-center gap-1 text-xs font-medium", trendColor)}>
          <TrendIcon className="size-3.5" />
          {academicStanding.trendLabel}
        </span>
      </KpiCard>

      <KpiCard label="Financial Status" icon={Wallet}>
        {financialStatus.cleared ? (
          <span className="flex items-center gap-1.5 text-lg font-semibold text-emerald-600">
            <CheckCircle2 className="size-4" />
            All Fees Cleared
          </span>
        ) : (
          <span className="text-lg font-semibold text-amber-600">
            Next Bill: ${Math.round(financialStatus.invoice.balance).toLocaleString()} due{" "}
            {formatShortDate(financialStatus.invoice.due_date)}
          </span>
        )}
      </KpiCard>

      <KpiCard label="Active Alerts" icon={BellRing}>
        <span className={cn("text-lg font-semibold", SEVERITY_TEXT[activeAlerts.severity])}>
          {activeAlerts.label}
        </span>
      </KpiCard>
    </div>
  );
}
