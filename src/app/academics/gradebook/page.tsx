import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { listSubjects } from "@/lib/actions/subjects";
import { listStudents } from "@/lib/actions/students";
import { listPersonnel } from "@/lib/actions/personnel";
import { GradebookView } from "@/components/academics/gradebook-view";

export const dynamic = "force-dynamic";

export default async function GradebookPage() {
  const [subjects, students, personnel] = await Promise.all([
    listSubjects(),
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
          Gradebook
        </h1>
        <p className="text-sm text-muted-foreground">
          Select a subject to record and review student grades
        </p>
      </header>

      <GradebookView subjects={subjects} students={students} teachers={personnel} />
    </div>
  );
}
