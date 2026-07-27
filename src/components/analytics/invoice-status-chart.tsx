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
import type { InvoiceStatusBreakdown } from "@/lib/supabase/types";

const chartConfig = {
  paid: {
    label: "Paid",
    color: "var(--chart-1)",
  },
  pending: {
    label: "Pending",
    color: "var(--chart-3)",
  },
} satisfies ChartConfig;

export function InvoiceStatusChart({ data }: { data: InvoiceStatusBreakdown }) {
  const chartData = [
    { status: "paid", count: data.paid, fill: "var(--color-paid)" },
    { status: "pending", count: data.pending, fill: "var(--color-pending)" },
  ];

  if (data.paid === 0 && data.pending === 0) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-muted-foreground">
        No invoices recorded yet
      </div>
    );
  }

  return (
    <ChartContainer config={chartConfig} className="mx-auto aspect-auto h-64">
      <PieChart>
        <ChartTooltip content={<ChartTooltipContent nameKey="status" hideLabel />} />
        <Pie data={chartData} dataKey="count" nameKey="status" innerRadius={50} strokeWidth={4}>
          {chartData.map((entry) => (
            <Cell key={entry.status} fill={entry.fill} />
          ))}
        </Pie>
        <ChartLegend content={<ChartLegendContent nameKey="status" />} />
      </PieChart>
    </ChartContainer>
  );
}
