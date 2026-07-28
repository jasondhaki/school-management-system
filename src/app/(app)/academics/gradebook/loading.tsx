import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { TableSkeleton } from "@/components/ui/table-skeleton";

export default function Loading() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 p-4 sm:p-8">
      <header>
        <h1 className="font-heading text-2xl font-semibold tracking-tight">
          Gradebook
        </h1>
        <p className="text-sm text-muted-foreground">
          Select a subject to record and review student grades
        </p>
      </header>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Skeleton className="h-9 w-full sm:w-64" />
        <Skeleton className="h-9 w-32" />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>
            <Skeleton className="h-5 w-32" />
          </CardTitle>
          <CardDescription>
            <Skeleton className="mt-1 h-4 w-56" />
          </CardDescription>
        </CardHeader>
        <CardContent>
          <TableSkeleton
            columns={["Student", "Grade", "Average", "Assessments", ""]}
            rows={3}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>
            <Skeleton className="h-5 w-32" />
          </CardTitle>
          <CardDescription>
            <Skeleton className="mt-1 h-4 w-56" />
          </CardDescription>
        </CardHeader>
        <CardContent>
          <TableSkeleton
            columns={["Student", "Assessment", "Score", "Percentage", "Date", ""]}
          />
        </CardContent>
      </Card>
    </div>
  );
}
