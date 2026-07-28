import Link from "next/link";
import { CalendarDays } from "lucide-react";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { formatDateTime } from "@/lib/format";
import type { AnnouncementWithAuthor } from "@/lib/supabase/types";

export function ParentEventsCard({ events }: { events: AnnouncementWithAuthor[] }) {
  return (
    <Card className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <CardHeader className="px-0 pt-0">
        <CardTitle>Upcoming School Events</CardTitle>
        <CardDescription>Latest notices for parents</CardDescription>
      </CardHeader>

      {events.length === 0 ? (
        <EmptyState icon={CalendarDays} title="No announcements yet" />
      ) : (
        <ul className="flex flex-col gap-3">
          {events.map((event) => (
            <li key={event.id} className="flex items-start gap-3 rounded-lg bg-slate-50/70 px-3 py-2.5">
              <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-sky-100 text-sky-600">
                <CalendarDays className="size-4" />
              </span>
              <div className="flex flex-1 flex-col gap-0.5">
                <span className="text-sm font-medium text-slate-800">{event.title}</span>
                <p className="line-clamp-2 text-xs text-slate-500">{event.content}</p>
                <span className="text-[11px] text-slate-400">{formatDateTime(event.created_at)}</span>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Button variant="ghost" size="sm" className="w-full" nativeButton={false} render={<Link href="/announcements" />}>
        View all announcements
      </Button>
    </Card>
  );
}
