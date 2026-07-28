import { Clock, MapPin } from "lucide-react";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { ScheduleItem, ScheduleStatus } from "@/lib/actions/student-schedule";

const STATUS_LABEL: Record<ScheduleStatus, string> = {
  completed: "Completed",
  "in-progress": "In Progress",
  upcoming: "Upcoming",
};

const STATUS_VARIANT: Record<ScheduleStatus, "secondary" | "success" | "outline"> = {
  completed: "secondary",
  "in-progress": "success",
  upcoming: "outline",
};

export function StudentScheduleCard({ items }: { items: ScheduleItem[] }) {
  return (
    <Card className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm ring-0">
      <CardHeader className="px-0 pt-0">
        <CardTitle>Today&apos;s Schedule</CardTitle>
      </CardHeader>

      {items.length === 0 ? (
        <p className="py-4 text-center text-sm text-slate-500">No classes scheduled today.</p>
      ) : (
        <ol className="relative flex flex-col gap-5 border-l border-slate-200 pl-5">
          {items.map((item) => (
            <li key={item.id} className="relative">
              <span
                className={cn(
                  "absolute top-1 -left-[25px] size-3 rounded-full ring-4 ring-white",
                  item.status === "in-progress"
                    ? "bg-emerald-500"
                    : item.status === "completed"
                      ? "bg-slate-300"
                      : "bg-sky-400"
                )}
              />
              <div className="flex items-start justify-between gap-2">
                <div className="flex flex-col gap-0.5">
                  <span className="text-sm font-medium text-slate-800">{item.subject_name}</span>
                  <span className="flex items-center gap-1 text-xs text-slate-500">
                    <Clock className="size-3" />
                    {item.start_time} – {item.end_time}
                  </span>
                  <span className="flex items-center gap-1 text-xs text-slate-500">
                    <MapPin className="size-3" />
                    {item.room_number}
                    {item.teacher_name ? ` · ${item.teacher_name}` : ""}
                  </span>
                </div>
                <Badge variant={STATUS_VARIANT[item.status]}>{STATUS_LABEL[item.status]}</Badge>
              </div>
            </li>
          ))}
        </ol>
      )}
    </Card>
  );
}
