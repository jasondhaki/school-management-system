import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { listDisciplineRecords } from "@/lib/actions/discipline";
import { listStudents } from "@/lib/actions/students";
import { listPersonnel } from "@/lib/actions/personnel";
import { DisciplineView } from "@/components/discipline/discipline-view";

export const dynamic = "force-dynamic";

export default async function DisciplinePage() {
  const [records, students, personnel] = await Promise.all([
    listDisciplineRecords(),
    listStudents(),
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
          Discipline Log
        </h1>
        <p className="text-sm text-muted-foreground">
          Review recent behavioral incidents and log new ones
        </p>
      </header>

      <DisciplineView records={records} students={students} reporters={personnel} />
    </div>
  );
}
