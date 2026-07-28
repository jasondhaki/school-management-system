"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Megaphone, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { AnnouncementFormDialog } from "@/components/announcements/announcement-form-dialog";
import { formatDateTime } from "@/lib/format";
import type { AnnouncementWithAuthor, Personnel } from "@/lib/supabase/types";

const AUDIENCE_LABELS: Record<string, string> = {
  all: "Everyone",
  teachers: "Teachers",
  parents: "Parents",
};

export function AnnouncementsView({
  announcements,
  personnel,
}: {
  announcements: AnnouncementWithAuthor[];
  personnel: Personnel[];
}) {
  const router = useRouter();
  const [formOpen, setFormOpen] = useState(false);

  function refresh() {
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end">
        <Button onClick={() => setFormOpen(true)}>
          <Plus className="size-4" />
          New Announcement
        </Button>
      </div>

      <div className="flex flex-col gap-4">
        {announcements.length === 0 ? (
          <div className="rounded-xl ring-1 ring-foreground/10">
            <EmptyState
              icon={Megaphone}
              title="No announcements yet"
              description="Publish an announcement to reach students, parents, or staff."
              action={{ label: "New Announcement", onClick: () => setFormOpen(true) }}
            />
          </div>
        ) : (
          announcements.map((announcement) => (
            <Card key={announcement.id}>
              <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0">
                <div className="flex items-start gap-2">
                  <Megaphone className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                  <div>
                    <p className="font-heading font-semibold">{announcement.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {announcement.author_name ?? "Unknown"} &middot;{" "}
                      {formatDateTime(announcement.created_at)}
                    </p>
                  </div>
                </div>
                <Badge variant="outline">
                  {AUDIENCE_LABELS[announcement.target_audience] ?? announcement.target_audience}
                </Badge>
              </CardHeader>
              <CardContent>
                <p className="whitespace-pre-wrap text-sm text-foreground/90">
                  {announcement.content}
                </p>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      <AnnouncementFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        authors={personnel}
        onSaved={() => {
          toast.success("Announcement published");
          refresh();
        }}
      />
    </div>
  );
}
