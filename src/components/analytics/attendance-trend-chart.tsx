"use client";

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import type { AttendanceTrendPoint } from "@/lib/supabase/types";

const chartConfig = {
  present_percentage: {
    label: "Present rate",
    color: "var(--chart-1)",
  },
} satisfies ChartConfig;

export function AttendanceTrendChart({ data }: { data: AttendanceTrendPoint[] }) {
  return (
    <ChartContainer config={chartConfig} className="aspect-auto h-64 w-full">
      <BarChart data={data} margin={{ left: 0, right: 12, top: 8 }}>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} />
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
                  <span className="text-muted-foreground">Present rate</span>
                  <span className="font-mono font-medium tabular-nums">{value}%</span>
                </div>
              )}
            />
          }
        />
        <Bar dataKey="present_percentage" fill="var(--color-present_percentage)" radius={4} />
      </BarChart>
    </ChartContainer>
  );
}
