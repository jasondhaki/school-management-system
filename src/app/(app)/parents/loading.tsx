import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="min-h-full w-full bg-slate-50 p-4 sm:p-8">
      <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-6">
        <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-2">
            <Skeleton className="h-7 w-56" />
            <Skeleton className="h-4 w-72" />
          </div>
          <Skeleton className="h-9 w-64" />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="mt-3 h-7 w-24" />
              <Skeleton className="mt-3 h-2 w-full" />
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="flex flex-col gap-6 lg:col-span-8">
            <Card className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <Skeleton className="h-5 w-48" />
              <Skeleton className="mt-4 h-72 w-full" />
            </Card>
            <Card className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <Skeleton className="h-5 w-40" />
              <div className="mt-4 flex flex-col gap-4">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            </Card>
          </div>

          <div className="flex flex-col gap-6 lg:col-span-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <Card key={i} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <Skeleton className="h-5 w-32" />
                <Skeleton className="mt-4 h-20 w-full" />
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
