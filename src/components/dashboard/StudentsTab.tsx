import { StudentsTabKpiRow } from "@/components/dashboard/students-tab-kpi-row";
import { StudentsTabGradeDistributionChart } from "@/components/dashboard/students-tab-grade-distribution-chart";
import { StudentsTabEnrollmentTrendChart } from "@/components/dashboard/students-tab-enrollment-trend-chart";
import { StudentsTabAtRiskWatchlist } from "@/components/dashboard/students-tab-at-risk-watchlist";
import { StudentsTabRecentAdmissions } from "@/components/dashboard/students-tab-recent-admissions";
import type { StudentsTabOverview } from "@/lib/actions/students-analytics";

export function StudentsTab({ overview }: { overview: StudentsTabOverview }) {
  return (
    <div className="flex flex-col gap-6">
      <StudentsTabKpiRow overview={overview} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <StudentsTabGradeDistributionChart items={overview.gradeDistribution} />
        <StudentsTabEnrollmentTrendChart items={overview.enrollmentTrend} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <StudentsTabAtRiskWatchlist items={overview.atRiskWatchlist} />
        <StudentsTabRecentAdmissions items={overview.recentAdmissions} />
      </div>
    </div>
  );
}
