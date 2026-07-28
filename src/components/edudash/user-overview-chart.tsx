"use client";

import { Cell, Pie, PieChart } from "recharts";
import {
  ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import type { UserOverviewSlice } from "@/lib/actions/dashboard";
import { ACCENT_HEX } from "@/components/edudash/theme";

const chartConfig = {
  Students: { label: "Students", color: ACCENT_HEX.teal },
  Teachers: { label: "Teachers", color: ACCENT_HEX.blue },
  Staff: { label: "Staff", color: ACCENT_HEX.purple },
} satisfies ChartConfig;

export function UserOverviewChart({ data }: { data: UserOverviewSlice[] }) {
  const total = data.reduce((sum, d) => sum + d.value, 0);
  const chartData = data.map((d) => ({
    name: d.name,
    value: d.value,
    fill: `var(--color-${d.name})`,
  }));

  return (
    <div className="relative">
      <ChartContainer config={chartConfig} className="mx-auto aspect-auto h-64">
        <PieChart>
          <ChartTooltip content={<ChartTooltipContent nameKey="name" hideLabel />} />
          <Pie
            data={chartData}
            dataKey="value"
            nameKey="name"
            innerRadius={55}
            outerRadius={80}
            strokeWidth={4}
            isAnimationActive={false}
          >
            {chartData.map((entry) => (
              <Cell key={entry.name} fill={entry.fill} />
            ))}
          </Pie>
          <ChartLegend content={<ChartLegendContent nameKey="name" />} />
        </PieChart>
      </ChartContainer>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center pb-8">
        <span className="text-2xl font-bold text-slate-800">{total.toLocaleString()}</span>
        <span className="text-xs text-slate-500">Total People</span>
      </div>
    </div>
  );
}
