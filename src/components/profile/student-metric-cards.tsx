import type { ComponentType } from "react";
import { CalendarCheck2, GraduationCap, ShieldAlert, TrendingDown, TrendingUp, Wallet } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { formatCurrency } from "@/lib/format";
import { ACCENT_STYLES, type Accent } from "@/components/edudash/theme";

type Metric = {
  key: string;
  label: string;
  value: string;
  icon: ComponentType<{ className?: string }>;
  accent: Accent;
  footer: React.ReactNode;
};

export function StudentMetricCards({
  currentGpa,
  gpaTrend,
  attendancePercentage,
  pendingFees,
  incidentCount,
}: {
  currentGpa: number;
  gpaTrend: number;
  attendancePercentage: number;
  pendingFees: number;
  incidentCount: number;
}) {
  const trendUp = gpaTrend >= 0;

  const metrics: Metric[] = [
    {
      key: "cgpa",
      label: "Overall CGPA",
      value: `${currentGpa.toFixed(2)} / 4.00`,
      icon: GraduationCap,
      accent: "teal",
      footer: (
        <span
          className={cn(
            "flex w-fit items-center gap-1 text-xs font-medium",
            trendUp ? "text-emerald-600" : "text-amber-600"
          )}
        >
          {trendUp ? <TrendingUp className="size-3.5" /> : <TrendingDown className="size-3.5" />}
          {trendUp ? "+" : ""}
          {gpaTrend.toFixed(2)} vs last term
        </span>
      ),
    },
    {
      key: "attendance",
      label: "Attendance Rate",
      value: `${Math.round(attendancePercentage)}%`,
      icon: CalendarCheck2,
      accent: attendancePercentage >= 90 ? "green" : "orange",
      footer: (
        <Badge variant={attendancePercentage >= 90 ? "success" : "warning"}>
          {attendancePercentage >= 90 ? "On Track" : "Needs Attention"}
        </Badge>
      ),
    },
    {
      key: "fees",
      label: "Pending Fees",
      value: pendingFees > 0 ? formatCurrency(pendingFees) : formatCurrency(0),
      icon: Wallet,
      accent: pendingFees > 0 ? "orange" : "green",
      footer: (
        <Badge variant={pendingFees > 0 ? "warning" : "success"}>
          {pendingFees > 0 ? "Unpaid" : "All Clear"}
        </Badge>
      ),
    },
    {
      key: "conduct",
      label: "Behavioral Record",
      value: `${incidentCount}`,
      icon: ShieldAlert,
      accent: incidentCount === 0 ? "green" : incidentCount === 1 ? "orange" : "purple",
      footer: (
        <Badge variant={incidentCount === 0 ? "success" : "warning"}>
          {incidentCount === 0 ? "No Incidents" : incidentCount === 1 ? "1 Warning" : `${incidentCount} Incidents`}
        </Badge>
      ),
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {metrics.map((metric) => {
        const accent = ACCENT_STYLES[metric.accent];
        const Icon = metric.icon;
        return (
          <Card
            key={metric.key}
            className={cn(
              "gap-3 rounded-2xl border border-slate-100 bg-gradient-to-br p-5 shadow-sm ring-0",
              accent.gradient
            )}
          >
            <span className={cn("flex size-10 items-center justify-center rounded-full", accent.badge)}>
              <Icon className="size-5" />
            </span>
            <div className="flex flex-col gap-1">
              <span className="text-sm text-slate-500">{metric.label}</span>
              <span className="font-heading text-2xl font-bold text-slate-800">{metric.value}</span>
            </div>
            {metric.footer}
          </Card>
        );
      })}
    </div>
  );
}
