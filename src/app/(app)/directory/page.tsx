import { listStudents } from "@/lib/actions/students";
import { listPersonnel } from "@/lib/actions/personnel";
import { listRecentAnnouncements } from "@/lib/actions/announcements";
import { getStudentsTabOverview } from "@/lib/actions/students-analytics";
import { getPersonnelOverview } from "@/lib/actions/personnel-overview";
import { getTeachersTabData } from "@/lib/actions/teachers-tab";
import { DirectoryShell } from "@/components/dashboard/directory-shell";

export const dynamic = "force-dynamic";

export default async function DirectoryPage() {
  const [students, personnel, recentAnnouncements, studentsTabOverview, personnelOverview, teachersTabData] =
    await Promise.all([
      listStudents(),
      listPersonnel(),
      listRecentAnnouncements(3),
      getStudentsTabOverview(),
      getPersonnelOverview(),
      getTeachersTabData(),
    ]);

  return (
    <DirectoryShell
      students={students}
      personnel={personnel}
      recentAnnouncements={recentAnnouncements}
      studentsTabOverview={studentsTabOverview}
      personnelOverview={personnelOverview}
      teachersTabData={teachersTabData}
    />
  );
}
