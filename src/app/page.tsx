import { listStudents } from "@/lib/actions/students";
import { listPersonnel } from "@/lib/actions/personnel";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [students, personnel] = await Promise.all([
    listStudents(),
    listPersonnel(),
  ]);

  return <DashboardShell students={students} personnel={personnel} />;
}
