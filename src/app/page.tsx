import { listStudents } from "@/lib/actions/students";
import { listPersonnel } from "@/lib/actions/personnel";
import { listRecentAnnouncements } from "@/lib/actions/announcements";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [students, personnel, recentAnnouncements] = await Promise.all([
    listStudents(),
    listPersonnel(),
    listRecentAnnouncements(3),
  ]);

  return (
    <DashboardShell
      students={students}
      personnel={personnel}
      recentAnnouncements={recentAnnouncements}
    />
  );
}
