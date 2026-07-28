"use client";

import { useEffect, useState } from "react";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { StatCards } from "@/components/edudash/stat-cards";
import { RevenueChart } from "@/components/edudash/revenue-chart";
import { IncomeExpenseChart } from "@/components/edudash/income-expense-chart";
import { NoticeBoard } from "@/components/edudash/notice-board";
import { getParentsDashboardData, type ParentsDashboardData, type StatCard } from "@/lib/actions/dashboard";
import { formatCurrency } from "@/lib/format";

function ParentsSkeleton() {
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

export function ParentsTab() {
  const [data, setData] = useState<ParentsDashboardData | null>(null);

  useEffect(() => {
    let cancelled = false;
    getParentsDashboardData().then((result) => {
      if (!cancelled) setData(result);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!data) return <ParentsSkeleton />;

  const stats: StatCard[] = [
    {
      key: "collected",
      label: "Fee Collected",
      value: formatCurrency(data.feeCollectedThisMonth),
      deltaLabel: "This Month",
      deltaDirection: "up",
      accent: "green",
    },
    {
      key: "pending",
      label: "Pending Fees",
      value: formatCurrency(data.pendingFees),
      deltaLabel: `${data.pendingInvoiceCount} Invoices`,
      deltaDirection: "down",
      accent: "orange",
    },
    {
      key: "payments",
      label: "Payments This Month",
      value: data.paymentsThisMonthCount.toLocaleString(),
      deltaLabel: "Parent transactions",
      deltaDirection: "up",
      accent: "teal",
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <StatCards stats={stats} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm ring-0 lg:col-span-8">
          <CardHeader className="px-0 pt-0">
            <CardTitle>Revenue Statistic</CardTitle>
            <CardDescription>Total fee billed versus fee collected, by month</CardDescription>
          </CardHeader>
          <RevenueChart data={data.revenueByMonth} />
        </Card>

        <div className="lg:col-span-4">
          <NoticeBoard announcements={data.noticeBoard} />
        </div>
      </div>

      <Card className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm ring-0">
        <CardHeader className="px-0 pt-0">
          <CardTitle>Income vs Expense</CardTitle>
          <CardDescription>Monthly income against operating expense</CardDescription>
        </CardHeader>
        <IncomeExpenseChart data={data.incomeExpenseByMonth} />
      </Card>
    </div>
  );
}
