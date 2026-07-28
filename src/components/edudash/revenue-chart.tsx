"use client";

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import {
  ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import type { MonthlyFeePoint } from "@/lib/actions/dashboard";
import { ACCENT_HEX } from "@/components/edudash/theme";

const chartConfig = {
  collectedFee: {
    label: "Collected Fee",
    color: ACCENT_HEX.teal,
  },
  outstandingFee: {
    label: "Outstanding Fee",
    color: ACCENT_HEX.orange,
  },
} satisfies ChartConfig;

export function RevenueChart({ data }: { data: MonthlyFeePoint[] }) {
  const chartData = data.map((point) => ({
    month: point.month,
    collectedFee: point.collectedFee,
    outstandingFee: Math.max(point.totalFee - point.collectedFee, 0),
    totalFee: point.totalFee,
  }));

  return (
    <ChartContainer config={chartConfig} className="aspect-auto h-72 w-full">
      <BarChart data={chartData} margin={{ left: 0, right: 12, top: 8 }}>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} />
        <YAxis
          tickLine={false}
          axisLine={false}
          tickMargin={8}
          width={48}
          tickFormatter={(value) => `$${Math.round(value / 1000)}k`}
        />
        <ChartTooltip
          content={
            <ChartTooltipContent
              labelFormatter={(label, payload) => {
                const total = payload?.[0]?.payload?.totalFee;
                return (
                  <div className="flex flex-col">
                    <span className="font-medium">{label}</span>
                    {total != null && (
                      <span className="text-xs text-muted-foreground">
                        Total fee ${Number(total).toLocaleString()}
                      </span>
                    )}
                  </div>
                );
              }}
            />
          }
        />
        <Bar
          dataKey="collectedFee"
          stackId="fee"
          fill="var(--color-collectedFee)"
          radius={[0, 0, 6, 6]}
          isAnimationActive={false}
        />
        <Bar
          dataKey="outstandingFee"
          stackId="fee"
          fill="var(--color-outstandingFee)"
          radius={[6, 6, 0, 0]}
          isAnimationActive={false}
        />
        <ChartLegend content={<ChartLegendContent />} />
      </BarChart>
    </ChartContainer>
  );
}
