import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { StatCards } from "@/components/edudash/stat-cards";
import { RevenueChart } from "@/components/edudash/revenue-chart";
import { IncomeExpenseChart } from "@/components/edudash/income-expense-chart";
import { UserOverviewChart } from "@/components/edudash/user-overview-chart";
import { AttendanceCard } from "@/components/edudash/attendance-card";
import { CalendarCard } from "@/components/edudash/calendar-card";
import { UpcomingEvents } from "@/components/edudash/upcoming-events";
import { NoticeBoard } from "@/components/edudash/notice-board";
import { LeaveRequests } from "@/components/edudash/leave-requests";
import { LeaderboardCard } from "@/components/edudash/leaderboard-card";
import type { DashboardOverview } from "@/lib/actions/dashboard";

export function EduDashboard({ data }: { data: DashboardOverview }) {
  return (
    <div className="light-scope min-h-full w-full bg-slate-50 p-4 sm:p-8">
      <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-6">
        <header>
          <h1 className="font-heading text-2xl font-semibold tracking-tight text-slate-800">
            Dashboard
          </h1>
          <p className="text-sm text-slate-500">
            A snapshot of students, staff, attendance, and finances across the school
          </p>
        </header>

        <StatCards stats={data.stats} />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="flex flex-col gap-6 lg:col-span-8">
            <Card className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm ring-0">
              <CardHeader className="px-0 pt-0">
                <CardTitle>Revenue Statistic</CardTitle>
                <CardDescription>Total fee billed versus fee collected, by month</CardDescription>
              </CardHeader>
              <RevenueChart data={data.revenueByMonth} />
            </Card>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              <Card className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm ring-0 md:col-span-2">
                <CardHeader className="px-0 pt-0">
                  <CardTitle>Income vs Expense</CardTitle>
                  <CardDescription>Monthly income against operating expense</CardDescription>
                </CardHeader>
                <IncomeExpenseChart data={data.incomeExpenseByMonth} />
              </Card>

              <Card className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm ring-0">
                <CardHeader className="px-0 pt-0">
                  <CardTitle>User Overview</CardTitle>
                  <CardDescription>+{data.newAdmissionsThisMonth} new admissions this month</CardDescription>
                </CardHeader>
                <UserOverviewChart data={data.userOverview} />
              </Card>
            </div>
          </div>

          <div className="flex flex-col gap-6 lg:col-span-4">
            <AttendanceCard attendance={data.attendance} />
            <CalendarCard />
            <UpcomingEvents events={data.upcomingEvents} />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
          <NoticeBoard announcements={data.noticeBoard} />
          <LeaveRequests requests={data.leaveRequests} />
          <LeaderboardCard title="Top Teachers" entries={data.topTeachers} />
          <LeaderboardCard title="Top Students" entries={data.topStudents} />
        </div>
      </div>
    </div>
  );
}
