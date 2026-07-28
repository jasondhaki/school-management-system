"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Bar,
  BarChart,
  CartesianGrid,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  XAxis,
  YAxis,
} from "recharts";
import {
  AlertTriangle,
  ClipboardList,
  Clock,
  Eye,
  GraduationCap,
  UserCog,
} from "lucide-react";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { cn } from "@/lib/utils";
import { ACCENT_HEX } from "@/components/edudash/theme";
import type {
  CoverageRow,
  CoverageStatus,
  TeachersTabData,
} from "@/lib/actions/teachers-tab";

const workloadChartConfig = {
  avgWeeklyHours: {
    label: "Avg Weekly Hours",
    color: ACCENT_HEX.blue,
  },
} satisfies ChartConfig;

const performanceChartConfig = {
  avgGrade: {
    label: "Avg Grade",
    color: ACCENT_HEX.purple,
  },
} satisfies ChartConfig;

const STATUS_BADGE: Record<CoverageStatus, "success" | "destructive" | "warning"> = {
  Covered: "success",
  "Needs Substitute": "destructive",
  "Pending Confirmation": "warning",
};

function KpiCard({
  icon: Icon,
  label,
  value,
  helper,
  tone,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  helper: string;
  tone: "blue" | "purple" | "danger" | "neutral" | "amber";
}) {
  const toneStyles: Record<typeof tone, { badge: string; gradient: string; helper: string }> = {
    blue: {
      badge: "bg-[#29b6f6]/15 text-[#29b6f6]",
      gradient: "from-[#29b6f6]/15 via-[#29b6f6]/5 to-transparent",
      helper: "text-slate-500",
    },
    purple: {
      badge: "bg-[#ab47bc]/15 text-[#ab47bc]",
      gradient: "from-[#ab47bc]/15 via-[#ab47bc]/5 to-transparent",
      helper: "text-slate-500",
    },
    danger: {
      badge: "bg-red-100 text-red-600",
      gradient: "from-red-500/15 via-red-500/5 to-transparent",
      helper: "text-red-600",
    },
    amber: {
      badge: "bg-amber-100 text-amber-700",
      gradient: "from-amber-500/15 via-amber-500/5 to-transparent",
      helper: "text-amber-700",
    },
    neutral: {
      badge: "bg-emerald-100 text-emerald-700",
      gradient: "from-emerald-500/15 via-emerald-500/5 to-transparent",
      helper: "text-emerald-700",
    },
  };
  const style = toneStyles[tone];

  return (
    <Card
      className={cn(
        "gap-3 rounded-2xl border border-slate-100 bg-gradient-to-br p-5 shadow-sm ring-0",
        style.gradient
      )}
    >
      <span className={cn("flex size-10 items-center justify-center rounded-full", style.badge)}>
        <Icon className="size-5" />
      </span>
      <div className="flex flex-col gap-1">
        <span className="text-sm text-slate-500">{label}</span>
        <span className="font-heading text-2xl font-bold text-slate-800">{value}</span>
      </div>
      <span className={cn("text-xs font-medium", style.helper)}>{helper}</span>
    </Card>
  );
}

export function TeachersTab({ data }: { data: TeachersTabData }) {
  const router = useRouter();
  const [coverage, setCoverage] = useState<CoverageRow[]>(data.coverage);

  const substituteRequirements = coverage.filter((c) => c.status !== "Covered").length;

  function assignSubstitute(rowId: string, substituteName: string) {
    setCoverage((prev) =>
      prev.map((row) =>
        row.id === rowId
          ? { ...row, substituteAssigned: substituteName, status: "Covered" as const }
          : row
      )
    );
    toast.success(`${substituteName} assigned to cover the class`);
  }

  return (
    <div className="light-scope flex flex-col gap-6 rounded-2xl bg-slate-50 p-4 sm:p-6">
      {/* Macro KPI Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          icon={GraduationCap}
          label="Total Instructional Staff"
          value={data.kpis.totalInstructionalStaff.toLocaleString()}
          helper="Active teachers"
          tone="blue"
        />
        <KpiCard
          icon={Clock}
          label="Average Weekly Workload"
          value={`${data.kpis.avgWeeklyWorkloadHours} hrs`}
          helper={data.kpis.isWorkloadSample ? "Illustrative capacity" : "Per teacher, this week"}
          tone="purple"
        />
        <KpiCard
          icon={UserCog}
          label="Substitute Requirements"
          value={substituteRequirements.toLocaleString()}
          helper={substituteRequirements > 0 ? "Needs coverage today" : "Fully covered today"}
          tone={substituteRequirements > 0 ? "danger" : "neutral"}
        />
        <KpiCard
          icon={ClipboardList}
          label="School-Wide Grading Backlog"
          value={data.kpis.gradingBacklog.toLocaleString()}
          helper="Ungraded items pending"
          tone="amber"
        />
      </div>

      {/* Analytics Section */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm ring-0">
          <CardHeader className="px-0 pt-0">
            <CardTitle>Workload Distribution</CardTitle>
            <CardDescription>Average weekly teaching hours by department</CardDescription>
          </CardHeader>
          <ChartContainer config={workloadChartConfig} className="aspect-auto h-72 w-full">
            <BarChart data={data.workloadByDepartment} margin={{ left: 0, right: 12, top: 8 }}>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="department" tickLine={false} axisLine={false} tickMargin={8} />
              <YAxis
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                width={32}
                tickFormatter={(value) => `${value}h`}
              />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Bar
                dataKey="avgWeeklyHours"
                fill="var(--color-avgWeeklyHours)"
                radius={[6, 6, 0, 0]}
                isAnimationActive={false}
              />
            </BarChart>
          </ChartContainer>
        </Card>

        <Card className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm ring-0">
          <CardHeader className="px-0 pt-0">
            <CardTitle>Department Performance</CardTitle>
            <CardDescription>Average student grades by department</CardDescription>
          </CardHeader>
          <ChartContainer config={performanceChartConfig} className="aspect-auto h-72 w-full">
            <RadarChart data={data.performanceByDepartment}>
              <PolarGrid />
              <PolarAngleAxis dataKey="department" tick={{ fontSize: 12 }} />
              <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fontSize: 10 }} />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Radar
                dataKey="avgGrade"
                stroke="var(--color-avgGrade)"
                fill="var(--color-avgGrade)"
                fillOpacity={0.35}
                isAnimationActive={false}
              />
            </RadarChart>
          </ChartContainer>
        </Card>
      </div>

      {/* Actionable Data Tables */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm ring-0">
          <CardHeader className="px-0 pt-0">
            <CardTitle>Grading &amp; Performance Watchlist</CardTitle>
            <CardDescription>Teachers falling behind on grading</CardDescription>
          </CardHeader>
          <div className="overflow-hidden rounded-xl ring-1 ring-slate-100">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Teacher</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>Pending Grades</TableHead>
                  <TableHead className="w-10" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.watchlist.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="py-6 text-center text-sm text-slate-500">
                      No teachers are behind on grading.
                    </TableCell>
                  </TableRow>
                ) : (
                  data.watchlist.map((row) => {
                    const isSampleRow = row.teacherId.startsWith("sample-");
                    return (
                      <TableRow key={row.teacherId}>
                        <TableCell className="font-medium text-slate-800">{row.teacherName}</TableCell>
                        <TableCell>
                          <Badge variant="secondary">{row.department}</Badge>
                        </TableCell>
                        <TableCell>
                          <span className={row.pendingGrades >= 100 ? "font-semibold text-red-600" : "text-slate-700"}>
                            {row.pendingGrades} ungraded tests
                          </span>
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label={`View ${row.teacherName}'s profile`}
                            disabled={isSampleRow}
                            onClick={() => router.push(`/teachers/${row.teacherId}`)}
                          >
                            <Eye className="size-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </Card>

        <Card className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm ring-0">
          <CardHeader className="px-0 pt-0">
            <CardTitle>Active Class Coverage</CardTitle>
            <CardDescription>Today&apos;s absent teachers and substitute assignments</CardDescription>
          </CardHeader>
          <div className="overflow-hidden rounded-xl ring-1 ring-slate-100">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Absent Teacher</TableHead>
                  <TableHead>Class / Period</TableHead>
                  <TableHead>Substitute</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {coverage.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="py-6 text-center text-sm text-slate-500">
                      No teachers are absent today.
                    </TableCell>
                  </TableRow>
                ) : (
                  coverage.map((row) => (
                    <TableRow key={row.id}>
                      <TableCell className="font-medium text-slate-800">{row.absentTeacher}</TableCell>
                      <TableCell className="text-slate-600">{row.classPeriod}</TableCell>
                      <TableCell>
                        {row.substituteAssigned ? (
                          <span className="text-slate-700">{row.substituteAssigned}</span>
                        ) : (
                          <Select onValueChange={(v) => assignSubstitute(row.id, String(v))}>
                            <SelectTrigger className="h-7 w-40 text-xs">
                              <SelectValue placeholder="Assign substitute" />
                            </SelectTrigger>
                            <SelectContent>
                              {data.availableSubstitutes.map((name) => (
                                <SelectItem key={name} value={name}>
                                  {name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge variant={STATUS_BADGE[row.status]} className="gap-1">
                          {row.status === "Needs Substitute" && <AlertTriangle className="size-3" />}
                          {row.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </Card>
      </div>
    </div>
  );
}
