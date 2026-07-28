import { AlertTriangle, BookOpen, CalendarCheck } from "lucide-react";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { cn } from "@/lib/utils";
import { formatDate } from "@/lib/format";
import type { ActivityEntry } from "@/lib/parent-insights";

const KIND_ICON: Record<ActivityEntry["kind"], typeof CalendarCheck> = {
  attendance: CalendarCheck,
  grade: BookOpen,
  discipline: AlertTriangle,
};

const KIND_DOT: Record<ActivityEntry["kind"], string> = {
  attendance: "bg-sky-100 text-sky-600",
  grade: "bg-emerald-100 text-emerald-600",
  discipline: "bg-amber-100 text-amber-600",
};

export function ParentActivityFeed({ items }: { items: ActivityEntry[] }) {
  return (
    <Card className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <CardHeader className="px-0 pt-0">
        <CardTitle>Recent Activity</CardTitle>
        <CardDescription>Attendance, grades, and conduct — most recent first</CardDescription>
      </CardHeader>

      {items.length === 0 ? (
        <EmptyState icon={CalendarCheck} title="No activity recorded yet" />
      ) : (
        <ol className="relative flex flex-col gap-6 border-l border-slate-200 pl-6">
          {items.map((entry) => {
            const Icon = KIND_ICON[entry.kind];
            return (
              <li key={entry.id} className="relative">
                <span
                  className={cn(
                    "absolute top-0.5 -left-[29px] flex size-5 items-center justify-center rounded-full ring-4 ring-white",
                    KIND_DOT[entry.kind]
                  )}
                >
                  <Icon className="size-3" />
                </span>
                <div className="flex flex-col gap-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-medium text-slate-800">{entry.title}</span>
                    <Badge variant={entry.badgeVariant}>{entry.badgeLabel}</Badge>
                  </div>
                  {entry.description && <p className="text-sm text-slate-500">{entry.description}</p>}
                  <span className="text-xs text-slate-400">{formatDate(entry.date)}</span>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </Card>
  );
}
