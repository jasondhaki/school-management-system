import { Skeleton } from "@/components/ui/skeleton";
import { TableSkeleton } from "@/components/ui/table-skeleton";

export default function Loading() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 p-4 sm:p-8">
      <header>
        <h1 className="font-heading text-2xl font-semibold tracking-tight">
          Daily Attendance
        </h1>
        <p className="text-sm text-muted-foreground">
          Select students and mark attendance for the chosen date
        </p>
      </header>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <Skeleton className="h-9 w-36" />
          <Skeleton className="h-9 w-16" />
        </div>
        <Skeleton className="h-9 w-full sm:max-w-xs" />
      </div>

      <TableSkeleton columns={["", "Student", "Grade", "Status"]} />
    </div>
  );
}
