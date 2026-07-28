"use client";

import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { ACCENT_HEX } from "@/components/edudash/theme";
import type { EnrollmentTrendPoint } from "@/lib/actions/dashboard";

const chartConfig = {
  newStudents: { label: "New Students", color: ACCENT_HEX.teal },
} satisfies ChartConfig;

export function EnrollmentTrendChart({ data }: { data: EnrollmentTrendPoint[] }) {
  return (
    <ChartContainer config={chartConfig} className="aspect-auto h-64 w-full">
      <AreaChart data={data} margin={{ left: 0, right: 12, top: 8 }}>
        <defs>
          <linearGradient id="fill-newStudents" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="var(--color-newStudents)" stopOpacity={0.35} />
            <stop offset="95%" stopColor="var(--color-newStudents)" stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} />
        <YAxis tickLine={false} axisLine={false} tickMargin={8} width={32} allowDecimals={false} />
        <ChartTooltip content={<ChartTooltipContent />} />
        <Area
          type="monotone"
          dataKey="newStudents"
          stroke="var(--color-newStudents)"
          fill="url(#fill-newStudents)"
          strokeWidth={2}
          isAnimationActive={false}
        />
      </AreaChart>
    </ChartContainer>
  );
}
