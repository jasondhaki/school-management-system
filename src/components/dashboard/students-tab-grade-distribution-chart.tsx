"use client";

import { Bar, BarChart, CartesianGrid, Cell, XAxis, YAxis } from "recharts";
import { BarChart3 } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { ACCENT_HEX } from "@/components/edudash/theme";
import type { GradeDistributionPoint } from "@/lib/actions/students-analytics";

const chartConfig = {
  count: { label: "Students" },
} satisfies ChartConfig;

const BAR_COLORS = [ACCENT_HEX.teal, ACCENT_HEX.blue];

export function StudentsTabGradeDistributionChart({ items }: { items: GradeDistributionPoint[] }) {
  const total = items.reduce((sum, i) => sum + i.count, 0);

  return (
    <Card className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm ring-0">
      <CardHeader className="px-0 pt-0">
        <CardTitle>Grade Distribution</CardTitle>
        <CardDescription>School-wide breakdown of recorded grades</CardDescription>
      </CardHeader>
      <CardContent className="px-0 pb-0">
        {total === 0 ? (
          <EmptyState icon={BarChart3} title="No grades recorded yet" />
        ) : (
          <ChartContainer config={chartConfig} className="aspect-auto h-72 w-full">
            <BarChart data={items} margin={{ left: 0, right: 12, top: 8 }}>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="letter" tickLine={false} axisLine={false} tickMargin={8} />
              <YAxis allowDecimals={false} tickLine={false} axisLine={false} tickMargin={8} width={32} />
              <ChartTooltip
                content={
                  <ChartTooltipContent
                    formatter={(value) => (
                      <div className="flex w-full items-center justify-between gap-3">
                        <span className="text-muted-foreground">Students</span>
                        <span className="font-mono font-medium text-foreground tabular-nums">{value}</span>
                      </div>
                    )}
                  />
                }
              />
              <Bar dataKey="count" radius={[6, 6, 0, 0]} isAnimationActive={false}>
                {items.map((item, i) => (
                  <Cell key={item.letter} fill={BAR_COLORS[i % BAR_COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  );
}
