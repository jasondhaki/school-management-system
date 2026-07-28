"use client";

import { toast } from "sonner";
import { CheckCircle2, CreditCard } from "lucide-react";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { formatCurrency, formatDate } from "@/lib/format";
import type { FinancialStatus } from "@/lib/parent-insights";

export function ParentFinancialCard({ status }: { status: FinancialStatus }) {
  if (status.cleared) {
    return (
      <Card className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <CardHeader className="px-0 pt-0">
          <CardTitle>Billing</CardTitle>
          <CardDescription>Account balance</CardDescription>
        </CardHeader>
        <div className="flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-3 text-sm font-medium text-emerald-700">
          <CheckCircle2 className="size-4 shrink-0" />
          All fees are cleared — nothing due right now.
        </div>
      </Card>
    );
  }

  const { invoice } = status;
  const paidPct = invoice.amount_due === 0 ? 0 : (invoice.total_paid / invoice.amount_due) * 100;

  return (
    <Card className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <CardHeader className="px-0 pt-0">
        <CardTitle>Billing</CardTitle>
        <CardDescription>{invoice.description}</CardDescription>
      </CardHeader>
      <div className="flex flex-col gap-3">
        <div className="flex items-baseline justify-between">
          <span className="text-2xl font-semibold text-slate-900">{formatCurrency(invoice.balance)}</span>
          <span className="text-xs text-slate-500">due {formatDate(invoice.due_date)}</span>
        </div>
        <Progress value={paidPct} className="h-1.5" />
        <span className="text-xs text-slate-500">
          {formatCurrency(invoice.total_paid)} paid of {formatCurrency(invoice.amount_due)}
        </span>
        <Button className="w-full" onClick={() => toast.info("Redirecting to secure payment gateway…")}>
          <CreditCard className="size-4" />
          Pay via Gateway
        </Button>
      </div>
    </Card>
  );
}
