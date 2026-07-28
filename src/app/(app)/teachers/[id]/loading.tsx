import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="light-scope min-h-full w-full bg-slate-100/80 p-4 sm:p-8">
      <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <Card className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm ring-0 lg:col-span-4">
            <div className="flex flex-col items-center gap-4">
              <Skeleton className="size-20 rounded-full" />
              <Skeleton className="h-5 w-32" />
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-9 w-full" />
            </div>
          </Card>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4 lg:col-span-8">
            {Array.from({ length: 4 }).map((_, i) => (
              <Card key={i} className="gap-3 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm ring-0">
                <Skeleton className="size-10 rounded-full" />
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-7 w-16" />
              </Card>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="flex flex-col gap-4 lg:col-span-8">
            <div className="flex gap-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-9 w-32 rounded-lg" />
              ))}
            </div>
            <Card className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm ring-0">
              <Skeleton className="h-64 w-full" />
            </Card>
          </div>
          <div className="flex flex-col gap-6 lg:col-span-4">
            <Card className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm ring-0">
              <Skeleton className="h-48 w-full" />
            </Card>
            <Card className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm ring-0">
              <Skeleton className="h-32 w-full" />
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
