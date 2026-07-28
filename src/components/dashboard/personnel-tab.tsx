"use client";

import { useEffect, useState } from "react";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { StatCards } from "@/components/edudash/stat-cards";
import { LeaveRequests } from "@/components/edudash/leave-requests";
import { LeaderboardCard } from "@/components/edudash/leaderboard-card";
import { TeacherWorkloadChart } from "@/components/dashboard/teacher-workload-chart";
import { getPersonnelDashboardData, type PersonnelDashboardData, type StatCard } from "@/lib/actions/dashboard";

function PersonnelSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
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

export function PersonnelTab() {
  const [data, setData] = useState<PersonnelDashboardData | null>(null);

  useEffect(() => {
    let cancelled = false;
    getPersonnelDashboardData().then((result) => {
      if (!cancelled) setData(result);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!data) return <PersonnelSkeleton />;

  const stats: StatCard[] = [
    {
      key: "teachers",
      label: "Total Teachers",
      value: data.totalTeachers.toLocaleString(),
      deltaLabel: `+${data.newTeachersThisMonth} This Month`,
      deltaDirection: "up",
      accent: "blue",
    },
    {
      key: "staff",
      label: "Support Staff",
      value: data.totalStaff.toLocaleString(),
      deltaLabel: data.totalStaff > 0 ? "Active" : "No staff yet",
      deltaDirection: "up",
      accent: "purple",
    },
    {
      key: "pending-leave",
      label: "Pending Leave Requests",
      value: data.leaveRequests.filter((r) => r.status === "pending").length.toLocaleString(),
      deltaLabel: "Awaiting approval",
      deltaDirection: "down",
      accent: "orange",
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <StatCards stats={stats} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm ring-0 lg:col-span-8">
          <CardHeader className="px-0 pt-0">
            <CardTitle>Teacher Workload</CardTitle>
            <CardDescription>Scheduled hours per week, by teacher</CardDescription>
          </CardHeader>
          <TeacherWorkloadChart data={data.workload} />
        </Card>

        <div className="lg:col-span-4">
          <LeaveRequests requests={data.leaveRequests} />
        </div>
      </div>

      <LeaderboardCard title="Top Teachers" entries={data.topTeachers} />
    </div>
  );
}
