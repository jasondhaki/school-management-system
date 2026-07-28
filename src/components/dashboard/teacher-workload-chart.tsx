"use client";

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { ACCENT_HEX } from "@/components/edudash/theme";
import type { TeacherWorkloadBar } from "@/lib/actions/dashboard";

const chartConfig = {
  weeklyHours: { label: "Hours / Week", color: ACCENT_HEX.purple },
} satisfies ChartConfig;

export function TeacherWorkloadChart({ data }: { data: TeacherWorkloadBar[] }) {
  return (
    <ChartContainer config={chartConfig} className="aspect-auto h-64 w-full">
      <BarChart data={data} margin={{ left: 0, right: 12, top: 8 }}>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="teacherName" tickLine={false} axisLine={false} tickMargin={8} interval={0} angle={-15} textAnchor="end" height={50} />
        <YAxis tickLine={false} axisLine={false} tickMargin={8} width={32} allowDecimals={false} />
        <ChartTooltip content={<ChartTooltipContent />} />
        <Bar dataKey="weeklyHours" fill="var(--color-weeklyHours)" radius={[6, 6, 0, 0]} isAnimationActive={false} />
      </BarChart>
    </ChartContainer>
  );
}
