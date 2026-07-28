import { notFound } from "next/navigation";
import { getPersonnelById } from "@/lib/actions/personnel";
import { listStudents } from "@/lib/actions/students";
import { getTeacherAnnouncements } from "@/lib/actions/announcements";
import {
  getTeacherClasses,
  getTeacherDocuments,
  getTeacherLeaveRequests,
  getTeacherOverview,
  getTeacherSchedule,
  getTeacherWorkloadAnalytics,
} from "@/lib/actions/teachers";
import { TeacherProfileView } from "@/components/profile/teacher-profile-view";

export const dynamic = "force-dynamic";

export default async function TeacherProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const teacher = await getPersonnelById(id);
  if (!teacher) notFound();

  const [classes, overview, workload, schedule, leaveRequests, documents, announcements, students] =
    await Promise.all([
      getTeacherClasses(id),
      getTeacherOverview(id),
      getTeacherWorkloadAnalytics(id),
      getTeacherSchedule(id),
      getTeacherLeaveRequests(id),
      getTeacherDocuments(id),
      getTeacherAnnouncements(5),
      listStudents(),
    ]);

  return (
    <TeacherProfileView
      teacher={teacher}
      classes={classes}
      overview={overview}
      workload={workload}
      schedule={schedule}
      leaveRequests={leaveRequests}
      documents={documents}
      announcements={announcements}
      students={students}
    />
  );
}
