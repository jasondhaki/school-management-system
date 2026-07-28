import { AlertTriangle, Sparkles } from "lucide-react";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { formatDate } from "@/lib/format";
import type { DisciplineRecordWithReporter } from "@/lib/supabase/types";

type TimelineEntry = {
  id: string;
  date: string;
  title: string;
  description: string | null;
  reporter: string | null;
  type: "incident" | "commendation";
};

const SAMPLE_TIMELINE: TimelineEntry[] = [
  {
    id: "sample-1",
    date: "2026-06-18",
    title: "Outstanding class participation",
    description: "Consistently volunteers to help peers during group work.",
    reporter: "Amara Okafor",
    type: "commendation",
  },
  {
    id: "sample-2",
    date: "2026-05-02",
    title: "Late to class",
    description: "Arrived 15 minutes after the bell without a note.",
    reporter: "Priya Nair",
    type: "incident",
  },
  {
    id: "sample-3",
    date: "2026-03-21",
    title: "Science fair project excellence",
    description: "Awarded top marks for an original research project.",
    reporter: "Lucas Bianchi",
    type: "commendation",
  },
];

export function ConductTab({ records }: { records: DisciplineRecordWithReporter[] }) {
  const isSample = records.length === 0;
  const entries: TimelineEntry[] = isSample
    ? SAMPLE_TIMELINE
    : records.map((record) => ({
        id: record.id,
        date: record.incident_date,
        title: record.title,
        description: record.description ?? record.action_taken,
        reporter: record.reporter_name,
        type: "incident",
      }));

  return (
    <Card className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm ring-0">
      <CardHeader className="px-0 pt-0">
        <CardTitle>Conduct &amp; Notes</CardTitle>
        <CardDescription>Discipline logs and positive remarks left by teachers</CardDescription>
      </CardHeader>

      <ol className="relative flex flex-col gap-6 border-l border-slate-200 pl-6">
        {entries.map((entry) => {
          const isPositive = entry.type === "commendation";
          return (
            <li key={entry.id} className="relative">
              <span
                className={cn(
                  "absolute top-0.5 -left-[29px] flex size-5 items-center justify-center rounded-full ring-4 ring-white",
                  isPositive ? "bg-emerald-100 text-emerald-600" : "bg-amber-100 text-amber-600"
                )}
              >
                {isPositive ? <Sparkles className="size-3" /> : <AlertTriangle className="size-3" />}
              </span>
              <div className="flex flex-col gap-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-medium text-slate-800">{entry.title}</span>
                  <Badge variant={isPositive ? "success" : "warning"} className="capitalize">
                    {entry.type}
                  </Badge>
                </div>
                {entry.description && (
                  <p className="text-sm text-slate-500">{entry.description}</p>
                )}
                <span className="text-xs text-slate-400">
                  {formatDate(entry.date)}
                  {entry.reporter ? ` · Reported by ${entry.reporter}` : ""}
                </span>
              </div>
            </li>
          );
        })}
      </ol>
    </Card>
  );
}
