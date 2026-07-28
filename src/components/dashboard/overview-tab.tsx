"use client";

import { useEffect, useState } from "react";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { StatCards } from "@/components/edudash/stat-cards";
import { UserOverviewChart } from "@/components/edudash/user-overview-chart";
import { CalendarCard } from "@/components/edudash/calendar-card";
import { UpcomingEvents } from "@/components/edudash/upcoming-events";
import { NoticeBoard } from "@/components/edudash/notice-board";
import { getOverviewDashboardData, type OverviewDashboardData } from "@/lib/actions/dashboard";

function OverviewSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i} className="gap-3 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm ring-0">
            <Skeleton className="size-10 rounded-full" />
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-7 w-16" />
          </Card>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm ring-0 lg:col-span-5">
          <Skeleton className="h-56 w-full" />
        </Card>
        <Card className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm ring-0 lg:col-span-7">
          <Skeleton className="h-56 w-full" />
        </Card>
      </div>
    </div>
  );
}

export function OverviewTab() {
  const [data, setData] = useState<OverviewDashboardData | null>(null);

  useEffect(() => {
    let cancelled = false;
    getOverviewDashboardData().then((result) => {
      if (!cancelled) setData(result);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!data) return <OverviewSkeleton />;

  return (
    <div className="flex flex-col gap-6">
      <StatCards stats={data.stats} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm ring-0 lg:col-span-5">
          <CardHeader className="px-0 pt-0">
            <CardTitle>Organization Overview</CardTitle>
            <CardDescription>+{data.newAdmissionsThisMonth} new admissions this month</CardDescription>
          </CardHeader>
          <UserOverviewChart data={data.userOverview} />
        </Card>

        <div className="lg:col-span-7">
          <NoticeBoard announcements={data.noticeBoard} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <UpcomingEvents events={data.upcomingEvents} />
        </div>
        <div className="lg:col-span-4">
          <CalendarCard />
        </div>
      </div>
    </div>
  );
}
