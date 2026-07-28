import { getDashboardOverview } from "@/lib/actions/dashboard";
import { EduDashboard } from "@/components/edudash/edu-dashboard";

export const dynamic = "force-dynamic";

export default async function Home() {
  const overview = await getDashboardOverview();

  return <EduDashboard data={overview} />;
}
