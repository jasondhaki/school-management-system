import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { listStudents } from "@/lib/actions/students";
import { AttendanceView } from "@/components/attendance/attendance-view";

export const dynamic = "force-dynamic";

export default async function AttendancePage() {
  const students = await listStudents();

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
          Daily Attendance
        </h1>
        <p className="text-sm text-muted-foreground">
          Select students and mark attendance for the chosen date
        </p>
      </header>

      <AttendanceView students={students} />
    </div>
  );
}
