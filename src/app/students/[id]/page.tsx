import { notFound } from "next/navigation";
import { getStudentById } from "@/lib/actions/students";
import { getStudentReportCard } from "@/lib/actions/grades";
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

  const reportCard = await getStudentReportCard(id);

  return <StudentProfileView student={student} reportCard={reportCard} />;
}
