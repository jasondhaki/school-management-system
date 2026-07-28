import { Users } from "lucide-react";
import { listStudents } from "@/lib/actions/students";
import { getStudentAcademicProfile, getStudentReportCard } from "@/lib/actions/grades";
import { getStudentAttendanceProfile } from "@/lib/actions/attendance";
import { listDisciplineRecordsByStudent } from "@/lib/actions/discipline";
import { getStudentFinanceSummary } from "@/lib/actions/invoices";
import { getParentFacingAnnouncements } from "@/lib/actions/announcements";
import { getHomeroomTeacher, getWeeklyAttendanceSnapshot } from "@/lib/actions/parents";
import { ParentDashboardView } from "@/components/parents/parent-dashboard-view";
import { EmptyState } from "@/components/ui/empty-state";
import {
  buildAcademicStanding,
  buildActiveAlerts,
  buildActivityFeed,
  buildFinancialStatus,
} from "@/lib/parent-insights";

export const dynamic = "force-dynamic";

export default async function ParentsPage({
  searchParams,
}: {
  searchParams: Promise<{ child?: string }>;
}) {
  const { child } = await searchParams;
  const students = await listStudents();

  if (students.length === 0) {
    return (
      <div className="flex min-h-full w-full items-center justify-center bg-slate-50 p-8">
        <EmptyState
          icon={Users}
          title="No enrolled children yet"
          description="Once a student is enrolled, their parent dashboard will appear here."
        />
      </div>
    );
  }

  const sortedStudents = [...students].sort((a, b) => a.name.localeCompare(b.name));
  const selectedStudent = sortedStudents.find((s) => s.id === child) ?? sortedStudents[0]!;

  const [academicProfile, reportCard, attendanceProfile, disciplineRecords, financeSummary, weeklyAttendance, homeroom, upcomingEvents] =
    await Promise.all([
      getStudentAcademicProfile(selectedStudent.id),
      getStudentReportCard(selectedStudent.id),
      getStudentAttendanceProfile(selectedStudent.id),
      listDisciplineRecordsByStudent(selectedStudent.id),
      getStudentFinanceSummary(selectedStudent.id),
      getWeeklyAttendanceSnapshot(selectedStudent.id),
      getHomeroomTeacher(selectedStudent.id),
      getParentFacingAnnouncements(3),
    ]);

  const academicStanding = buildAcademicStanding(academicProfile);
  const financialStatus = buildFinancialStatus(financeSummary);
  const activeAlerts = buildActiveAlerts(reportCard, disciplineRecords);
  const activityFeed = buildActivityFeed(attendanceProfile.monthlyLog, academicProfile.examResults, disciplineRecords);

  return (
    <ParentDashboardView
      students={sortedStudents}
      selectedStudent={selectedStudent}
      weeklyAttendance={weeklyAttendance}
      academicStanding={academicStanding}
      financialStatus={financialStatus}
      activeAlerts={activeAlerts}
      gpaProgression={academicProfile.gpaProgression}
      activityFeed={activityFeed.items}
      homeroomTeacher={homeroom.teacher}
      upcomingEvents={upcomingEvents}
    />
  );
}
