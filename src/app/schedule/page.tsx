import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { listTimetables } from "@/lib/actions/timetables";
import { listSubjects } from "@/lib/actions/subjects";
import { listPersonnel } from "@/lib/actions/personnel";
import { ScheduleView } from "@/components/schedule/schedule-view";

export const dynamic = "force-dynamic";

export default async function SchedulePage() {
  const [sessions, subjects, personnel] = await Promise.all([
    listTimetables(),
    listSubjects(),
    listPersonnel(),
  ]);

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 p-4 sm:p-8">
      <Button
        variant="ghost"
        size="sm"
        className="w-fit"
        nativeButton={false}
        render={<Link href="/" />}
      >
        <ArrowLeft className="size-4" />
        Back to Directory
      </Button>

      <header>
        <h1 className="font-heading text-2xl font-semibold tracking-tight">
          Weekly Schedule
        </h1>
        <p className="text-sm text-muted-foreground">
          View the class timetable and schedule new sessions
        </p>
      </header>

      <ScheduleView sessions={sessions} subjects={subjects} teachers={personnel} />
    </div>
  );
}
