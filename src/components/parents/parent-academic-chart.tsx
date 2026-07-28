"use client";

import { CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts";
import { LineChart as LineChartIcon } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { ACCENT_HEX } from "@/components/edudash/theme";
import type { GpaProgressionPoint } from "@/lib/actions/grades";

const chartConfig = {
  gpa: { label: "Academic Average (GPA)", color: ACCENT_HEX.blue },
} satisfies ChartConfig;

export function ParentAcademicChart({ gpaProgression }: { gpaProgression: GpaProgressionPoint[] }) {
  const data = gpaProgression.slice(-6);

  return (
    <Card className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <CardHeader className="px-0 pt-0">
        <CardTitle>Academic Trajectory</CardTitle>
        <CardDescription>Grade average across recent academic terms</CardDescription>
      </CardHeader>
      <CardContent className="px-0 pb-0">
        {data.length === 0 ? (
          <EmptyState
            icon={LineChartIcon}
            title="No graded assessments yet"
            description="This chart fills in once assessments are recorded for the term."
          />
        ) : (
          <ChartContainer config={chartConfig} className="aspect-auto h-72 w-full">
            <LineChart data={data} margin={{ left: 0, right: 12, top: 8 }}>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="term" tickLine={false} axisLine={false} tickMargin={8} />
              <YAxis domain={[0, 4]} tickLine={false} axisLine={false} tickMargin={8} width={32} />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Line
                type="monotone"
                dataKey="gpa"
                stroke="var(--color-gpa)"
                strokeWidth={2}
                dot={{ r: 4, fill: "var(--color-gpa)" }}
                activeDot={{ r: 6 }}
                isAnimationActive={false}
              />
            </LineChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  );
}
