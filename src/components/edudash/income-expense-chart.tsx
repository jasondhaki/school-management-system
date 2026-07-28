"use client";

import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";
import {
  ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import type { MonthlyIncomeExpensePoint } from "@/lib/actions/dashboard";
import { ACCENT_HEX } from "@/components/edudash/theme";

const chartConfig = {
  income: {
    label: "Income",
    color: ACCENT_HEX.green,
  },
  expense: {
    label: "Expense",
    color: ACCENT_HEX.orange,
  },
} satisfies ChartConfig;

export function IncomeExpenseChart({ data }: { data: MonthlyIncomeExpensePoint[] }) {
  return (
    <ChartContainer config={chartConfig} className="aspect-auto h-72 w-full">
      <AreaChart data={data} margin={{ left: 0, right: 12, top: 8 }}>
        <defs>
          <linearGradient id="fill-income" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="var(--color-income)" stopOpacity={0.35} />
            <stop offset="95%" stopColor="var(--color-income)" stopOpacity={0.02} />
          </linearGradient>
          <linearGradient id="fill-expense" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="var(--color-expense)" stopOpacity={0.35} />
            <stop offset="95%" stopColor="var(--color-expense)" stopOpacity={0.02} />
          </linearGradient>
        </defs>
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
        <Area
          type="step"
          dataKey="income"
          stroke="var(--color-income)"
          fill="url(#fill-income)"
          strokeWidth={2}
          isAnimationActive={false}
        />
        <Area
          type="step"
          dataKey="expense"
          stroke="var(--color-expense)"
          fill="url(#fill-expense)"
          strokeWidth={2}
          isAnimationActive={false}
        />
        <ChartLegend content={<ChartLegendContent />} />
      </AreaChart>
    </ChartContainer>
  );
}
