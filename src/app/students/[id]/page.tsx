import { notFound } from "next/navigation";
import { getStudentById } from "@/lib/actions/students";
import { getStudentReportCard } from "@/lib/actions/grades";
import { getStudentAttendanceSummary } from "@/lib/actions/attendance";
import { listDisciplineRecordsByStudent } from "@/lib/actions/discipline";
import { getStudentFinanceSummary } from "@/lib/actions/invoices";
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

  const [reportCard, attendanceSummary, disciplineRecords, financeSummary] =
    await Promise.all([
      getStudentReportCard(id),
      getStudentAttendanceSummary(id),
      listDisciplineRecordsByStudent(id),
      getStudentFinanceSummary(id),
    ]);

  return (
    <StudentProfileView
      student={student}
      reportCard={reportCard}
      attendanceSummary={attendanceSummary}
      disciplineRecords={disciplineRecords}
      financeSummary={financeSummary}
    />
  );
}
