import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { listAnnouncements } from "@/lib/actions/announcements";
import { listPersonnel } from "@/lib/actions/personnel";
import { AnnouncementsView } from "@/components/announcements/announcements-view";

export const dynamic = "force-dynamic";

export default async function AnnouncementsPage() {
  const [announcements, personnel] = await Promise.all([
    listAnnouncements(),
    listPersonnel(),
  ]);

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 p-4 sm:p-8">
      <Button
        variant="ghost"
        size="sm"
        className="w-fit"
        nativeButton={false}
        render={<Link href="/" />}
      >
        <ArrowLeft className="size-4" />
        Back to Directory
      </Button>

      <header>
        <h1 className="font-heading text-2xl font-semibold tracking-tight">
          Notice Board
        </h1>
        <p className="text-sm text-muted-foreground">
          School-wide announcements for staff, teachers, and parents
        </p>
      </header>

      <AnnouncementsView announcements={announcements} personnel={personnel} />
    </div>
  );
}
