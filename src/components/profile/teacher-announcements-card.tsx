import Link from "next/link";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { formatDateTime, initials } from "@/lib/format";
import type { AnnouncementWithAuthor } from "@/lib/supabase/types";

export function TeacherAnnouncementsCard({ announcements }: { announcements: AnnouncementWithAuthor[] }) {
  return (
    <Card className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm ring-0">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 px-0 pt-0">
        <CardTitle>Quick Announcements</CardTitle>
        <Button variant="ghost" size="sm" nativeButton={false} render={<Link href="/announcements" />}>
          View all
        </Button>
      </CardHeader>

      {announcements.length === 0 ? (
        <p className="py-4 text-center text-sm text-slate-500">No announcements for staff yet.</p>
      ) : (
        <ul className="flex flex-col gap-4">
          {announcements.map((announcement) => (
            <li key={announcement.id} className="flex items-start gap-3">
              <Avatar size="sm">
                <AvatarFallback>{initials(announcement.author_name ?? "SC")}</AvatarFallback>
              </Avatar>
              <div className="flex flex-1 flex-col gap-0.5">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-slate-800">{announcement.title}</span>
                  <Badge variant="secondary" className="capitalize">
                    {announcement.target_audience}
                  </Badge>
                </div>
                <p className="line-clamp-1 text-xs text-slate-500">{announcement.content}</p>
                <span className="text-[11px] text-slate-400">
                  {announcement.author_name ?? "Unknown"} &middot; {formatDateTime(announcement.created_at)}
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
