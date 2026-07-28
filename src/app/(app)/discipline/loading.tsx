import { Skeleton } from "@/components/ui/skeleton";
import { TableSkeleton } from "@/components/ui/table-skeleton";

export default function Loading() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 p-4 sm:p-8">
      <header>
        <h1 className="font-heading text-2xl font-semibold tracking-tight">
          Discipline Log
        </h1>
        <p className="text-sm text-muted-foreground">
          Review recent behavioral incidents and log new ones
        </p>
      </header>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Skeleton className="h-9 w-full sm:max-w-xs" />
        <Skeleton className="h-9 w-32" />
      </div>

      <TableSkeleton columns={["Student", "Title", "Action Taken", "Date", ""]} />
    </div>
  );
}
