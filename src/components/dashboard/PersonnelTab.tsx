"use client";

import { useState } from "react";
import { toast } from "sonner";
import {
  Building2,
  CalendarClock,
  CheckCircle2,
  Clock,
  ShieldAlert,
  Users,
  XCircle,
} from "lucide-react";
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, XAxis, YAxis } from "recharts";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { EmptyState } from "@/components/ui/empty-state";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { ACCENT_HEX, ACCENT_STYLES, type Accent } from "@/components/edudash/theme";
import { cn } from "@/lib/utils";
import { initials } from "@/lib/format";
import type { HRLeaveRequest, PersonnelOverview } from "@/lib/actions/personnel-overview";

type KpiCard = {
  key: string;
  label: string;
  value: string;
  icon: typeof Users;
  accent: Accent;
  footer: React.ReactNode;
  amber?: boolean;
};

export function PersonnelTab({ overview }: { overview: PersonnelOverview }) {
  const [leaveRequests, setLeaveRequests] = useState<HRLeaveRequest[]>(overview.pendingLeaveRequests);

  const pendingCount = leaveRequests.filter((r) => r.status === "pending").length;

  function resolveLeave(id: string, decision: "approved" | "denied") {
    const request = leaveRequests.find((r) => r.id === id);
    setLeaveRequests((prev) => prev.filter((r) => r.id !== id));
    if (request) {
      toast[decision === "approved" ? "success" : "error"](
        `${request.name}'s leave request ${decision === "approved" ? "approved" : "denied"}`
      );
    }
  }

  const kpis: KpiCard[] = [
    {
      key: "total-staff",
      label: "Total Operational Staff",
      value: overview.totalOperationalStaff.toLocaleString(),
      icon: Users,
      accent: "teal",
      footer: <span className="text-xs text-slate-500">Non-teaching staff</span>,
    },
    {
      key: "shift-coverage",
      label: "Shift Coverage (Today)",
      value: `${overview.shiftCoveragePercentage}%`,
      icon: Clock,
      accent: "blue",
      footer: <span className="text-xs text-slate-500">{overview.shiftCoverageLabel}</span>,
    },
    {
      key: "pending-leave",
      label: "Pending Leave Requests",
      value: pendingCount.toLocaleString(),
      icon: ShieldAlert,
      accent: "orange",
      amber: true,
      footer: (
        <Badge variant={pendingCount > 0 ? "warning" : "success"}>
          {pendingCount > 0 ? "Needs Review" : "All Clear"}
        </Badge>
      ),
    },
    {
      key: "dept-count",
      label: "Department Count",
      value: overview.departmentCount.toLocaleString(),
      icon: Building2,
      accent: "purple",
      footer: <span className="text-xs text-slate-500">Active departments</span>,
    },
  ];

  const donutConfig = Object.fromEntries(
    overview.departmentDistribution.map((d) => [
      d.department,
      { label: d.department, color: ACCENT_HEX[d.accent] },
    ])
  ) satisfies ChartConfig;

  const attendanceConfig = {
    percentage: { label: "Shift completion", color: "var(--chart-1)" },
  } satisfies ChartConfig;

  return (
    <div className="light-scope flex flex-col gap-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => {
          const accent = ACCENT_STYLES[kpi.accent];
          const Icon = kpi.icon;
          return (
            <Card
              key={kpi.key}
              className={cn(
                "gap-3 rounded-2xl border p-5 shadow-sm ring-0",
                kpi.amber
                  ? "border-amber-200 bg-gradient-to-br from-amber-100/60 via-amber-50/40 to-transparent"
                  : cn("border-slate-100 bg-gradient-to-br", accent.gradient)
              )}
            >
              <span
                className={cn(
                  "flex size-10 items-center justify-center rounded-full",
                  kpi.amber ? "bg-amber-100 text-amber-700" : accent.badge
                )}
              >
                <Icon className="size-5" />
              </span>
              <div className="flex flex-col gap-1">
                <span className="text-sm text-slate-500">{kpi.label}</span>
                <span className="font-heading text-2xl font-bold text-slate-800">{kpi.value}</span>
              </div>
              {kpi.footer}
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm ring-0">
          <CardHeader className="px-0 pt-0">
            <CardTitle>Department Distribution</CardTitle>
            <CardDescription>Share of operational staff by department</CardDescription>
          </CardHeader>
          <ChartContainer config={donutConfig} className="mx-auto aspect-auto h-64">
            <PieChart>
              <ChartTooltip content={<ChartTooltipContent nameKey="department" hideLabel />} />
              <Pie
                data={overview.departmentDistribution}
                dataKey="count"
                nameKey="department"
                innerRadius={50}
                strokeWidth={4}
              >
                {overview.departmentDistribution.map((entry) => (
                  <Cell key={entry.department} fill={ACCENT_HEX[entry.accent]} />
                ))}
              </Pie>
              <ChartLegend content={<ChartLegendContent nameKey="department" />} />
            </PieChart>
          </ChartContainer>
        </Card>

        <Card className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm ring-0">
          <CardHeader className="px-0 pt-0">
            <CardTitle>Operational Attendance Trend</CardTitle>
            <CardDescription>Daily shift completion over the last 7 days</CardDescription>
          </CardHeader>
          <ChartContainer config={attendanceConfig} className="aspect-auto h-64 w-full">
            <BarChart data={overview.attendanceTrend} margin={{ left: 0, right: 12, top: 8 }}>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="day" tickLine={false} axisLine={false} tickMargin={8} />
              <YAxis
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                domain={[0, 100]}
                tickFormatter={(value) => `${value}%`}
                width={40}
              />
              <ChartTooltip
                content={
                  <ChartTooltipContent
                    formatter={(value) => (
                      <div className="flex w-full items-center justify-between gap-4">
                        <span className="text-muted-foreground">Completed</span>
                        <span className="font-mono font-medium tabular-nums">{value}%</span>
                      </div>
                    )}
                  />
                }
              />
              <Bar dataKey="percentage" fill="var(--color-percentage)" radius={4} />
            </BarChart>
          </ChartContainer>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm ring-0">
          <CardHeader className="px-0 pt-0">
            <CardTitle>Pending HR Actions</CardTitle>
            <CardDescription>Leave requests awaiting approval</CardDescription>
          </CardHeader>
          {leaveRequests.length === 0 ? (
            <EmptyState icon={CheckCircle2} title="No pending leave requests" />
          ) : (
            <div className="overflow-hidden rounded-xl ring-1 ring-slate-100">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Staff Name</TableHead>
                    <TableHead>Department</TableHead>
                    <TableHead>Leave Type</TableHead>
                    <TableHead>Dates</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {leaveRequests.map((request) => (
                    <TableRow key={request.id}>
                      <TableCell className="font-medium text-slate-800">{request.name}</TableCell>
                      <TableCell>
                        <Badge variant="secondary">{request.department}</Badge>
                      </TableCell>
                      <TableCell className="text-slate-600">{request.leaveType}</TableCell>
                      <TableCell className="text-slate-600">{request.dates}</TableCell>
                      <TableCell>
                        <div className="flex justify-end gap-2">
                          <Button
                            size="icon-sm"
                            variant="ghost"
                            aria-label={`Approve ${request.name}'s leave request`}
                            className="text-emerald-600 hover:bg-emerald-50 hover:text-emerald-700"
                            onClick={() => resolveLeave(request.id, "approved")}
                          >
                            <CheckCircle2 className="size-4" />
                          </Button>
                          <Button
                            size="icon-sm"
                            variant="ghost"
                            aria-label={`Deny ${request.name}'s leave request`}
                            className="text-red-600 hover:bg-red-50 hover:text-red-700"
                            onClick={() => resolveLeave(request.id, "denied")}
                          >
                            <XCircle className="size-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </Card>

        <Card className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm ring-0">
          <CardHeader className="px-0 pt-0">
            <CardTitle>Active Shift Roster</CardTitle>
            <CardDescription className="flex items-center gap-1.5">
              <CalendarClock className="size-3.5" /> Who&apos;s on duty today
            </CardDescription>
          </CardHeader>
          <div className="overflow-hidden rounded-xl ring-1 ring-slate-100">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Staff Name</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Shift Timing</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {overview.shiftRoster.map((entry) => (
                  <TableRow key={entry.id}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Avatar size="sm">
                          <AvatarFallback>{initials(entry.name)}</AvatarFallback>
                        </Avatar>
                        <span className="font-medium text-slate-800">{entry.name}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-slate-600">{entry.role}</TableCell>
                    <TableCell className="text-slate-600">{entry.shiftTiming}</TableCell>
                    <TableCell>
                      <Badge variant={entry.status === "on_duty" ? "success" : "destructive"}>
                        {entry.status === "on_duty" ? "On Duty" : "Absent"}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>
      </div>
    </div>
  );
}
