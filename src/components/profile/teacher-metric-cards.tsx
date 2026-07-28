import type { ComponentType } from "react";
import { AlertTriangle, CalendarClock, Target, Users } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { ACCENT_STYLES, type Accent } from "@/components/edudash/theme";
import type { TeacherOverview } from "@/lib/actions/teachers";

type Metric = {
  key: string;
  label: string;
  value: string;
  icon: ComponentType<{ className?: string }>;
  accent: Accent;
  footer: React.ReactNode;
};

export function TeacherMetricCards({ overview }: { overview: TeacherOverview }) {
  const metrics: Metric[] = [
    {
      key: "students",
      label: "Total Assigned Students",
      value: `${overview.totalStudents}`,
      icon: Users,
      accent: "blue",
      footer: <span className="text-xs text-slate-500">Across all classes</span>,
    },
    {
      key: "load",
      label: "Weekly Class Load",
      value: `${overview.weeklyClassHours} Hours/Wk`,
      icon: CalendarClock,
      accent: "purple",
      footer: (
        <span className="text-xs text-slate-500">
          {overview.weeklyClassCount} sessions scheduled
        </span>
      ),
    },
    {
      key: "pass-rate",
      label: "Avg Student Pass Rate",
      value: `${overview.avgPassRate}%`,
      icon: Target,
      accent: overview.avgPassRate >= 80 ? "green" : "orange",
      footer: (
        <Badge variant={overview.avgPassRate >= 80 ? "success" : "warning"}>
          {overview.avgPassRate >= 80 ? "On Track" : "Needs Attention"}
        </Badge>
      ),
    },
    {
      key: "ungraded",
      label: "Ungraded Exams",
      value: `${overview.ungradedExamsPending} Pending`,
      icon: AlertTriangle,
      accent: overview.ungradedExamsPending === 0 ? "green" : "orange",
      footer: (
        <Badge variant={overview.ungradedExamsPending === 0 ? "success" : "warning"}>
          {overview.ungradedExamsPending === 0 ? "All Graded" : "Needs Review"}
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
