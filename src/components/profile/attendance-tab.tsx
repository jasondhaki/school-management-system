"use client";

import { Cell, Pie, PieChart } from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ChartConfig, ChartContainer, ChartLegend, ChartLegendContent, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { ACCENT_HEX } from "@/components/edudash/theme";
import { formatDate } from "@/lib/format";
import { ATTENDANCE_STATUS_VARIANT } from "@/lib/status-badges";
import type { AttendanceSummary } from "@/lib/supabase/types";
import type { AttendanceDayLog } from "@/lib/actions/attendance";

const chartConfig = {
  Present: { label: "Present", color: ACCENT_HEX.teal },
  Late: { label: "Late", color: ACCENT_HEX.blue },
  Absent: { label: "Absent", color: ACCENT_HEX.orange },
  Excused: { label: "Excused", color: ACCENT_HEX.purple },
} satisfies ChartConfig;

export function AttendanceTab({
  summary,
  monthlyLog,
  monthLabel,
}: {
  summary: AttendanceSummary;
  monthlyLog: AttendanceDayLog[];
  monthLabel: string;
}) {
  const chartData = [
    { name: "Present", value: summary.present },
    { name: "Late", value: summary.late },
    { name: "Absent", value: summary.absent },
    { name: "Excused", value: summary.excused },
  ].filter((d) => d.value > 0);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
      <Card className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm ring-0 lg:col-span-2">
        <CardHeader className="px-0 pt-0">
          <CardTitle>Attendance Breakdown</CardTitle>
          <CardDescription>{summary.total} recorded days</CardDescription>
        </CardHeader>
        <CardContent className="px-0 pb-0">
          {summary.total === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">No attendance recorded yet.</p>
          ) : (
            <div className="relative">
              <ChartContainer config={chartConfig} className="mx-auto aspect-auto h-56">
                <PieChart>
                  <ChartTooltip content={<ChartTooltipContent nameKey="name" hideLabel />} />
                  <Pie
                    data={chartData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={50}
                    outerRadius={75}
                    strokeWidth={4}
                    isAnimationActive={false}
                  >
                    {chartData.map((entry) => (
                      <Cell key={entry.name} fill={`var(--color-${entry.name})`} />
                    ))}
                  </Pie>
                  <ChartLegend content={<ChartLegendContent nameKey="name" />} />
                </PieChart>
              </ChartContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center pb-8">
                <span className="text-2xl font-bold text-slate-800">
                  {Math.round(summary.present_percentage)}%
                </span>
                <span className="text-xs text-slate-500">Present</span>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm ring-0 lg:col-span-3">
        <CardHeader className="px-0 pt-0">
          <CardTitle>Daily Attendance Log</CardTitle>
          <CardDescription>{monthLabel}</CardDescription>
        </CardHeader>
        <CardContent className="px-0 pb-0">
          {monthlyLog.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">No attendance recorded for this month.</p>
          ) : (
            <div className="grid max-h-80 grid-cols-2 gap-2 overflow-y-auto pr-1 sm:grid-cols-3">
              {monthlyLog.map((day) => (
                <div
                  key={day.date}
                  className="flex items-center justify-between gap-2 rounded-lg bg-slate-50/70 px-3 py-2"
                >
                  <span className="text-sm text-slate-600">{formatDate(day.date)}</span>
                  <Badge variant={ATTENDANCE_STATUS_VARIANT[day.status]} className="capitalize">
                    {day.status}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
