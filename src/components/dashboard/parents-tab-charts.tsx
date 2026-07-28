"use client";

import { Area, AreaChart, Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import {
  ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { ACCENT_HEX } from "@/components/edudash/theme";
import type { EngagementPoint, RevenueTrendPoint } from "@/lib/actions/parents-tab";

const revenueChartConfig = {
  paid: {
    label: "Paid",
    color: ACCENT_HEX.teal,
  },
  pending: {
    label: "Pending",
    color: ACCENT_HEX.orange,
  },
} satisfies ChartConfig;

export function RevenueCollectionTrendChart({ data }: { data: RevenueTrendPoint[] }) {
  return (
    <ChartContainer config={revenueChartConfig} className="aspect-auto h-72 w-full">
      <BarChart data={data} margin={{ left: 0, right: 12, top: 8 }}>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} />
        <YAxis
          tickLine={false}
          axisLine={false}
          tickMargin={8}
          width={48}
          tickFormatter={(value) => `$${Math.round(value / 1000)}k`}
        />
        <ChartTooltip content={<ChartTooltipContent />} />
        <Bar
          dataKey="paid"
          stackId="revenue"
          fill="var(--color-paid)"
          radius={[0, 0, 6, 6]}
          isAnimationActive={false}
        />
        <Bar
          dataKey="pending"
          stackId="revenue"
          fill="var(--color-pending)"
          radius={[6, 6, 0, 0]}
          isAnimationActive={false}
        />
        <ChartLegend content={<ChartLegendContent />} />
      </BarChart>
    </ChartContainer>
  );
}

const engagementChartConfig = {
  value: {
    label: "Messages",
    color: ACCENT_HEX.purple,
  },
} satisfies ChartConfig;

export function ParentEngagementChart({ data }: { data: EngagementPoint[] }) {
  return (
    <ChartContainer config={engagementChartConfig} className="aspect-auto h-72 w-full">
      <AreaChart data={data} margin={{ left: 0, right: 12, top: 8 }}>
        <defs>
          <linearGradient id="fill-parent-engagement" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="var(--color-value)" stopOpacity={0.35} />
            <stop offset="95%" stopColor="var(--color-value)" stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} interval={4} />
        <YAxis tickLine={false} axisLine={false} tickMargin={8} width={32} allowDecimals={false} />
        <ChartTooltip content={<ChartTooltipContent />} />
        <Area
          type="monotone"
          dataKey="value"
          stroke="var(--color-value)"
          fill="url(#fill-parent-engagement)"
          strokeWidth={2}
          isAnimationActive={false}
        />
      </AreaChart>
    </ChartContainer>
  );
}
