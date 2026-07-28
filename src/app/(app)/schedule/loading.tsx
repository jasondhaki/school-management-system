import { Fragment } from "react";
import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 p-4 sm:p-8">
      <header>
        <h1 className="font-heading text-2xl font-semibold tracking-tight">
          Weekly Schedule
        </h1>
        <p className="text-sm text-muted-foreground">
          View the class timetable and schedule new sessions
        </p>
      </header>

      <div className="flex justify-end">
        <Skeleton className="h-9 w-32" />
      </div>

      <div className="overflow-hidden rounded-xl ring-1 ring-foreground/10 p-4">
        <div className="grid grid-cols-[64px_repeat(5,1fr)] gap-2">
          <div />
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-6 w-full" />
          ))}
        </div>
        <div className="mt-3 grid grid-cols-[64px_repeat(5,1fr)] gap-2">
          {Array.from({ length: 6 }).map((_, r) => (
            <Fragment key={r}>
              <Skeleton className="h-14 w-10" />
              {Array.from({ length: 5 }).map((_, c) => (
                <Skeleton key={c} className="h-14 w-full" />
              ))}
            </Fragment>
          ))}
        </div>
      </div>
    </div>
  );
}
