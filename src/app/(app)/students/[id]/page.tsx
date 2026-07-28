import { notFound } from "next/navigation";
import { getStudentById } from "@/lib/actions/students";
import { getStudentAcademicProfile } from "@/lib/actions/grades";
import { getStudentAttendanceProfile } from "@/lib/actions/attendance";
import { listDisciplineRecordsByStudent } from "@/lib/actions/discipline";
import { getStudentFinanceSummary } from "@/lib/actions/invoices";
import { getStudentTodaySchedule, getStudentLeaveRequests } from "@/lib/actions/student-schedule";
import { StudentProfileView } from "@/components/profile/student-profile-view";

export const dynamic = "force-dynamic";

export default async function StudentProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const student = await getStudentById(id);

  if (!student) notFound();

  const [academicProfile, attendanceProfile, disciplineRecords, financeSummary, schedule, leaveRequests] =
    await Promise.all([
      getStudentAcademicProfile(id),
      getStudentAttendanceProfile(id),
      listDisciplineRecordsByStudent(id),
      getStudentFinanceSummary(id),
      getStudentTodaySchedule(id),
      getStudentLeaveRequests(id),
    ]);

  return (
    <StudentProfileView
      student={student}
      academicProfile={academicProfile}
      attendanceProfile={attendanceProfile}
      disciplineRecords={disciplineRecords}
      financeSummary={financeSummary}
      schedule={schedule}
      leaveRequests={leaveRequests}
    />
  );
}
