"use client";

import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { TrendingUp } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { ACCENT_HEX } from "@/components/edudash/theme";
import type { EnrollmentTrendPoint } from "@/lib/actions/students-analytics";

const chartConfig = {
  admissions: { label: "New Admissions", color: ACCENT_HEX.blue },
} satisfies ChartConfig;

export function StudentsTabEnrollmentTrendChart({ items }: { items: EnrollmentTrendPoint[] }) {
  const total = items.reduce((sum, i) => sum + i.admissions, 0);

  return (
    <Card className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm ring-0">
      <CardHeader className="px-0 pt-0">
        <CardTitle>Enrollment Trend</CardTitle>
        <CardDescription>New admissions over the last 12 months</CardDescription>
      </CardHeader>
      <CardContent className="px-0 pb-0">
        {total === 0 ? (
          <EmptyState icon={TrendingUp} title="No admissions recorded yet" />
        ) : (
          <ChartContainer config={chartConfig} className="aspect-auto h-72 w-full">
            <AreaChart data={items} margin={{ left: 0, right: 12, top: 8 }}>
              <defs>
                <linearGradient id="fill-admissions" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--color-admissions)" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="var(--color-admissions)" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} />
              <YAxis allowDecimals={false} tickLine={false} axisLine={false} tickMargin={8} width={32} />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Area
                type="monotone"
                dataKey="admissions"
                stroke="var(--color-admissions)"
                fill="url(#fill-admissions)"
                strokeWidth={2}
                isAnimationActive={false}
              />
            </AreaChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  );
}
