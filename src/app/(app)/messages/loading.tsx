import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 p-4 sm:p-8">
      <header>
        <h1 className="font-heading text-2xl font-semibold tracking-tight">
          Staff Inbox
        </h1>
        <p className="text-sm text-muted-foreground">
          Direct messages between personnel
        </p>
      </header>

      <div className="flex h-[70vh] min-h-[420px] flex-col overflow-hidden rounded-xl ring-1 ring-foreground/10">
        <div className="flex items-center gap-2 border-b border-foreground/10 p-3">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-9 w-56" />
        </div>

        <div className="flex min-h-0 flex-1">
          <div className="flex w-56 shrink-0 flex-col gap-1 border-r border-foreground/10 p-2 sm:w-64">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex items-center gap-2 px-1 py-2.5">
                <Skeleton className="size-7 shrink-0 rounded-full" />
                <div className="flex flex-1 flex-col gap-1.5">
                  <Skeleton className="h-3.5 w-24" />
                  <Skeleton className="h-3 w-16" />
                </div>
              </div>
            ))}
          </div>

          <div className="flex min-w-0 flex-1 flex-col">
            <div className="border-b border-foreground/10 p-3">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="mt-1.5 h-3 w-20" />
            </div>
            <div className="flex-1 space-y-2 p-3">
              <Skeleton className="ml-auto h-9 w-2/3" />
              <Skeleton className="h-9 w-1/2" />
              <Skeleton className="ml-auto h-9 w-3/5" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
