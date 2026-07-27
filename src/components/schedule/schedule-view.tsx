"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScheduleFormDialog } from "@/components/schedule/schedule-form-dialog";
import { DeleteAlertDialog } from "@/components/dashboard/delete-alert-dialog";
import { deleteTimetable } from "@/lib/actions/timetables";
import { DAY_OF_WEEK_OPTIONS } from "@/lib/constants";
import type { DayOfWeek, Personnel, SubjectWithTeacher, TimetableWithDetails } from "@/lib/supabase/types";

const HOUR_START = 7;
const HOUR_END = 17;
const HOURS = Array.from({ length: HOUR_END - HOUR_START }, (_, i) => HOUR_START + i);
const ROW_HEIGHT_PX = 64;

const COLOR_PALETTE = [
  "bg-sky-100 border-sky-300 text-sky-900 dark:bg-sky-950/60 dark:border-sky-800 dark:text-sky-200",
  "bg-emerald-100 border-emerald-300 text-emerald-900 dark:bg-emerald-950/60 dark:border-emerald-800 dark:text-emerald-200",
  "bg-amber-100 border-amber-300 text-amber-900 dark:bg-amber-950/60 dark:border-amber-800 dark:text-amber-200",
  "bg-violet-100 border-violet-300 text-violet-900 dark:bg-violet-950/60 dark:border-violet-800 dark:text-violet-200",
  "bg-rose-100 border-rose-300 text-rose-900 dark:bg-rose-950/60 dark:border-rose-800 dark:text-rose-200",
  "bg-cyan-100 border-cyan-300 text-cyan-900 dark:bg-cyan-950/60 dark:border-cyan-800 dark:text-cyan-200",
];

function colorFor(subjectId: string): string {
  let hash = 0;
  for (let i = 0; i < subjectId.length; i++) {
    hash = (hash * 31 + subjectId.charCodeAt(i)) >>> 0;
  }
  return COLOR_PALETTE[hash % COLOR_PALETTE.length]!;
}

function timeToMinutes(hm: string): number {
  const [h, m] = hm.slice(0, 5).split(":").map(Number);
  return (h ?? 0) * 60 + (m ?? 0);
}

function formatHourLabel(hour: number): string {
  const period = hour < 12 ? "AM" : "PM";
  const displayHour = hour % 12 === 0 ? 12 : hour % 12;
  return `${displayHour} ${period}`;
}

function formatTimeLabel(hm: string): string {
  const minutes = timeToMinutes(hm);
  const hour = Math.floor(minutes / 60);
  const min = minutes % 60;
  const period = hour < 12 ? "AM" : "PM";
  const displayHour = hour % 12 === 0 ? 12 : hour % 12;
  return `${displayHour}:${min.toString().padStart(2, "0")} ${period}`;
}

export function ScheduleView({
  sessions,
  subjects,
  teachers,
}: {
  sessions: TimetableWithDetails[];
  subjects: SubjectWithTeacher[];
  teachers: Personnel[];
}) {
  const router = useRouter();
  const [formOpen, setFormOpen] = useState(false);
  const [deleting, setDeleting] = useState<TimetableWithDetails | undefined>();

  const sessionsByDay = useMemo(() => {
    const map = new Map<DayOfWeek, TimetableWithDetails[]>();
    for (const day of DAY_OF_WEEK_OPTIONS) map.set(day, []);
    for (const session of sessions) {
      map.get(session.day_of_week)?.push(session);
    }
    return map;
  }, [sessions]);

  function refresh() {
    router.refresh();
  }

  const gridStartMinutes = HOUR_START * 60;
  const bodyHeight = HOURS.length * ROW_HEIGHT_PX;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end">
        <Button onClick={() => setFormOpen(true)}>
          <Plus className="size-4" />
          Add Class
        </Button>
      </div>

      <div className="overflow-x-auto rounded-xl ring-1 ring-foreground/10">
        <div className="min-w-[720px]">
          <div className="grid grid-cols-[64px_repeat(5,1fr)]">
            <div className="border-b border-foreground/10" />
            {DAY_OF_WEEK_OPTIONS.map((day) => (
              <div
                key={day}
                className="border-b border-l border-foreground/10 p-2 text-center text-sm font-medium"
              >
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-[64px_repeat(5,1fr)]">
            <div className="relative" style={{ height: bodyHeight }}>
              {HOURS.map((hour) => (
                <div
                  key={hour}
                  className="absolute right-2 -translate-y-1/2 text-xs text-muted-foreground"
                  style={{ top: (hour - HOUR_START) * ROW_HEIGHT_PX }}
                >
                  {formatHourLabel(hour)}
                </div>
              ))}
            </div>

            {DAY_OF_WEEK_OPTIONS.map((day) => (
              <div
                key={day}
                className="relative border-l border-foreground/10"
                style={{ height: bodyHeight }}
              >
                {HOURS.map((hour) => (
                  <div
                    key={hour}
                    className="absolute inset-x-0 border-t border-foreground/10"
                    style={{ top: (hour - HOUR_START) * ROW_HEIGHT_PX }}
                  />
                ))}

                {sessionsByDay.get(day)?.map((session) => {
                  const top =
                    ((timeToMinutes(session.start_time) - gridStartMinutes) / 60) * ROW_HEIGHT_PX;
                  const height =
                    ((timeToMinutes(session.end_time) - timeToMinutes(session.start_time)) / 60) *
                    ROW_HEIGHT_PX;

                  return (
                    <button
                      key={session.id}
                      type="button"
                      onClick={() => setDeleting(session)}
                      className={`absolute inset-x-1 overflow-hidden rounded-md border p-1.5 text-left text-xs leading-tight transition-opacity hover:opacity-80 ${colorFor(session.subject_id)}`}
                      style={{ top, height: Math.max(height, 20) }}
                    >
                      <p className="truncate font-medium">{session.subject_name}</p>
                      <p className="truncate opacity-80">{session.teacher_name ?? "Unassigned"}</p>
                      <p className="truncate opacity-80">Room {session.room_number}</p>
                      <p className="truncate opacity-70">
                        {formatTimeLabel(session.start_time)}–{formatTimeLabel(session.end_time)}
                      </p>
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      <ScheduleFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        subjects={subjects}
        teachers={teachers}
        onSaved={() => {
          toast.success("Class session scheduled");
          refresh();
        }}
      />

      <DeleteAlertDialog
        open={Boolean(deleting)}
        onOpenChange={(next) => !next && setDeleting(undefined)}
        entityLabel={deleting ? `${deleting.subject_name} (${deleting.day_of_week})` : "this session"}
        onConfirm={() => deleteTimetable(deleting!.id)}
        onDeleted={() => {
          toast.success("Session removed");
          refresh();
        }}
      />
    </div>
  );
}
