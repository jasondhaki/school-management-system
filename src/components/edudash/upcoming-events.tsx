import Link from "next/link";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ACCENT_STYLES } from "@/components/edudash/theme";
import type { UpcomingEvent } from "@/lib/actions/dashboard";

export function UpcomingEvents({ events }: { events: UpcomingEvent[] }) {
  return (
    <Card className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm ring-0">
      <CardHeader className="px-0 pt-0">
        <CardTitle>Upcoming Events</CardTitle>
      </CardHeader>
      <ul className="flex flex-col gap-3">
        {events.map((event) => (
          <li
            key={event.id}
            className={cn(
              "flex items-center gap-3 rounded-xl border-l-4 bg-slate-50/70 px-3 py-2.5",
              ACCENT_STYLES[event.accent].line.replace("bg-", "border-")
            )}
          >
            <div className="flex flex-1 flex-col">
              <span className="text-sm font-medium text-slate-800">{event.title}</span>
              <span className="text-xs text-slate-500">
                {event.date} &middot; {event.time}
              </span>
            </div>
            <Button variant="outline" size="sm" nativeButton={false} render={<Link href={event.href} />}>
              View
            </Button>
          </li>
        ))}
      </ul>
    </Card>
  );
}
