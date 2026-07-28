import type { ComponentType } from "react";
import {
  BadgeDollarSign,
  CalendarCheck2,
  GraduationCap,
  ReceiptText,
  TrendingDown,
  TrendingUp,
  UserCog,
  Users,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { ACCENT_STYLES } from "@/components/edudash/theme";
import type { StatCard } from "@/lib/actions/dashboard";

const STAT_ICONS: Record<string, ComponentType<{ className?: string }>> = {
  students: GraduationCap,
  teachers: Users,
  staff: UserCog,
  collected: BadgeDollarSign,
  pending: ReceiptText,
  attendance: CalendarCheck2,
};

export function StatCards({ stats }: { stats: StatCard[] }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
      {stats.map((stat) => {
        const Icon = STAT_ICONS[stat.key] ?? GraduationCap;
        const accent = ACCENT_STYLES[stat.accent];
        const TrendIcon = stat.deltaDirection === "up" ? TrendingUp : TrendingDown;

        return (
          <Card
            key={stat.key}
            className={cn(
              "gap-3 rounded-2xl border border-slate-100 bg-gradient-to-br p-5 shadow-sm ring-0",
              accent.gradient
            )}
          >
            <div className="flex items-center justify-between">
              <span className={cn("flex size-10 items-center justify-center rounded-full", accent.badge)}>
                <Icon className="size-5" />
              </span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-sm text-slate-500">{stat.label}</span>
              <span className="font-heading text-2xl font-bold text-slate-800">{stat.value}</span>
            </div>
            <div
              className={cn(
                "flex w-fit items-center gap-1 text-xs font-medium",
                stat.deltaDirection === "up" ? "text-emerald-600" : "text-amber-600"
              )}
            >
              <TrendIcon className="size-3.5" />
              {stat.deltaLabel}
            </div>
          </Card>
        );
      })}
    </div>
  );
}
