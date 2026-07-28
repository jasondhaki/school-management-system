"use client";

import { useEffect, useState } from "react";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { StatCards } from "@/components/edudash/stat-cards";
import { AttendanceCard } from "@/components/edudash/attendance-card";
import { LeaderboardCard } from "@/components/edudash/leaderboard-card";
import { EnrollmentTrendChart } from "@/components/dashboard/enrollment-trend-chart";
import { GradeDistributionChart } from "@/components/dashboard/grade-distribution-chart";
import { getStudentsDashboardData, type StudentsDashboardData, type StatCard } from "@/lib/actions/dashboard";

function StudentsSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {Array.from({ length: 2 }).map((_, i) => (
          <Card key={i} className="gap-3 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm ring-0">
            <Skeleton className="size-10 rounded-full" />
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-7 w-16" />
          </Card>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm ring-0 lg:col-span-8">
          <Skeleton className="h-56 w-full" />
        </Card>
        <Card className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm ring-0 lg:col-span-4">
          <Skeleton className="h-56 w-full" />
        </Card>
      </div>
    </div>
  );
}

export function StudentsTab() {
  const [data, setData] = useState<StudentsDashboardData | null>(null);

  useEffect(() => {
    let cancelled = false;
    getStudentsDashboardData().then((result) => {
      if (!cancelled) setData(result);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!data) return <StudentsSkeleton />;

  const stats: StatCard[] = [
    {
      key: "students",
      label: "Total Students",
      value: data.totalStudents.toLocaleString(),
      deltaLabel: `+${data.newStudentsThisMonth} This Month`,
      deltaDirection: "up",
      accent: "teal",
    },
    {
      key: "new-enrollments",
      label: "New Enrollments",
      value: data.newStudentsThisMonth.toLocaleString(),
      deltaLabel: "This Month",
      deltaDirection: "up",
      accent: "blue",
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <StatCards stats={stats} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm ring-0 lg:col-span-8">
          <CardHeader className="px-0 pt-0">
            <CardTitle>Enrollment Trend</CardTitle>
            <CardDescription>New students enrolled by month, this year</CardDescription>
          </CardHeader>
          <EnrollmentTrendChart data={data.enrollmentTrend} />
        </Card>

        <div className="lg:col-span-4">
          <AttendanceCard attendance={data.attendance} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm ring-0 lg:col-span-6">
          <CardHeader className="px-0 pt-0">
            <CardTitle>Grade Distribution</CardTitle>
            <CardDescription>Students enrolled per grade level</CardDescription>
          </CardHeader>
          <GradeDistributionChart data={data.gradeDistribution} />
        </Card>

        <div className="lg:col-span-6">
          <LeaderboardCard title="Top Students" entries={data.topStudents} />
        </div>
      </div>
    </div>
  );
}
