import type { ComponentType } from "react";
import { DollarSign, MailWarning, Smartphone, TrendingUp } from "lucide-react";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getParentsTabData } from "@/lib/actions/parents-tab";
import { formatCurrency } from "@/lib/format";
import { cn } from "@/lib/utils";
import { RevenueCollectionTrendChart, ParentEngagementChart } from "@/components/dashboard/parents-tab-charts";
import { DelinquentAccountsTable } from "@/components/dashboard/delinquent-accounts-table";
import { RecentCommunicationsTable } from "@/components/dashboard/recent-communications-table";

type KpiCard = {
  key: string;
  label: string;
  value: string;
  sub: string;
  icon: ComponentType<{ className?: string }>;
  badge: string;
  gradient: string;
};

export async function ParentsTab() {
  const data = await getParentsTabData();
  const { kpis } = data;

  const outstandingIsSevere = kpis.totalOutstandingRevenue > 10000;
  const collectionIsHealthy = kpis.collectionRate > 90;

  const kpiCards: KpiCard[] = [
    {
      key: "outstanding",
      label: "Total Outstanding Revenue",
      value: formatCurrency(kpis.totalOutstandingRevenue),
      sub: "Unpaid tuition & fees across all students",
      icon: DollarSign,
      badge: outstandingIsSevere ? "bg-red-100 text-red-600" : "bg-amber-100 text-amber-600",
      gradient: outstandingIsSevere
        ? "from-red-500/10 via-red-500/5 to-transparent"
        : "from-amber-500/10 via-amber-500/5 to-transparent",
    },
    {
      key: "collection",
      label: "Collection Rate",
      value: `${kpis.collectionRate}%`,
      sub: "Invoices paid so far this month",
      icon: TrendingUp,
      badge: collectionIsHealthy ? "bg-emerald-100 text-emerald-600" : "bg-slate-100 text-slate-600",
      gradient: collectionIsHealthy
        ? "from-emerald-500/10 via-emerald-500/5 to-transparent"
        : "from-slate-500/10 via-slate-500/5 to-transparent",
    },
    {
      key: "adoption",
      label: "Portal Adoption Rate",
      value: `${kpis.portalAdoptionRate}%`,
      sub: "Parents active in the last 30 days",
      icon: Smartphone,
      badge: "bg-sky-100 text-sky-600",
      gradient: "from-sky-500/10 via-sky-500/5 to-transparent",
    },
    {
      key: "unread",
      label: "Unread Messages",
      value: kpis.unreadMessages.toLocaleString(),
      sub: "Waiting in the staff inbox",
      icon: MailWarning,
      badge: kpis.unreadMessages > 0 ? "bg-orange-100 text-orange-600" : "bg-slate-100 text-slate-600",
      gradient:
        kpis.unreadMessages > 0
          ? "from-orange-500/10 via-orange-500/5 to-transparent"
          : "from-slate-500/10 via-slate-500/5 to-transparent",
    },
  ];

  return (
    <div className="flex w-full flex-col gap-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <Card
              key={card.key}
              className={cn(
                "gap-3 rounded-2xl border border-slate-100 bg-gradient-to-br p-5 shadow-sm ring-0",
                card.gradient
              )}
            >
              <span className={cn("flex size-10 items-center justify-center rounded-full", card.badge)}>
                <Icon className="size-5" />
              </span>
              <div className="flex flex-col gap-1">
                <span className="text-sm text-slate-500">{card.label}</span>
                <span className="font-heading text-2xl font-bold text-slate-800">{card.value}</span>
              </div>
              <span className="text-xs text-slate-400">{card.sub}</span>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm ring-0">
          <CardHeader className="px-0 pt-0">
            <CardTitle>Revenue Collection Trend</CardTitle>
            <CardDescription>Paid vs pending invoices, last 6 months</CardDescription>
          </CardHeader>
          <RevenueCollectionTrendChart data={data.revenueTrend} />
        </Card>

        <Card className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm ring-0">
          <CardHeader className="px-0 pt-0">
            <CardTitle>Parent Engagement</CardTitle>
            <CardDescription>Daily message activity, last 30 days</CardDescription>
          </CardHeader>
          <ParentEngagementChart data={data.engagementTrend} />
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm ring-0">
          <CardHeader className="px-0 pt-0">
            <CardTitle>Delinquent Accounts Watchlist</CardTitle>
            <CardDescription>Families with the highest unpaid balances</CardDescription>
          </CardHeader>
          <DelinquentAccountsTable accounts={data.delinquentAccounts} />
        </Card>

        <Card className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm ring-0">
          <CardHeader className="px-0 pt-0">
            <CardTitle>Recent Communications</CardTitle>
            <CardDescription>Latest incoming messages from parents</CardDescription>
          </CardHeader>
          <RecentCommunicationsTable communications={data.recentCommunications} />
        </Card>
      </div>
    </div>
  );
}
