import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="min-h-full w-full bg-slate-50 p-4 sm:p-8">
      <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-6">
        <header>
          <h1 className="font-heading text-2xl font-semibold tracking-tight text-slate-800">
            Dashboard
          </h1>
          <p className="text-sm text-slate-500">
            A snapshot of students, staff, attendance, and finances across the school
          </p>
        </header>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i} className="gap-3 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm ring-0">
              <Skeleton className="size-10 rounded-full" />
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-7 w-16" />
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="flex flex-col gap-6 lg:col-span-8">
            <Card className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm ring-0">
              <CardHeader className="px-0 pt-0">
                <CardTitle>
                  <Skeleton className="h-5 w-40" />
                </CardTitle>
              </CardHeader>
              <Skeleton className="h-72 w-full" />
            </Card>
          </div>
          <div className="flex flex-col gap-6 lg:col-span-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <Card key={i} className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm ring-0">
                <Skeleton className="h-40 w-full" />
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
