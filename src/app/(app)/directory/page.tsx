import { listStudents } from "@/lib/actions/students";
import { listPersonnel } from "@/lib/actions/personnel";
import { listRecentAnnouncements } from "@/lib/actions/announcements";
import { DirectoryShell } from "@/components/dashboard/directory-shell";

export const dynamic = "force-dynamic";

export default async function DirectoryPage() {
  const [students, personnel, recentAnnouncements] = await Promise.all([
    listStudents(),
    listPersonnel(),
    listRecentAnnouncements(3),
  ]);

  return (
    <DirectoryShell
      students={students}
      personnel={personnel}
      recentAnnouncements={recentAnnouncements}
    />
  );
}
