import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { listApplications } from "@/lib/actions/applications";
import { AdmissionsTable } from "@/components/admissions/admissions-table";

export const dynamic = "force-dynamic";

export default async function AdmissionsPage() {
  const applications = await listApplications();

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
          Admissions
        </h1>
        <p className="text-sm text-muted-foreground">
          Review and process enrollment applications
        </p>
      </header>

      <AdmissionsTable applications={applications} />
    </div>
  );
}
