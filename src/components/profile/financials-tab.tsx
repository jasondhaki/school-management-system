import { Receipt } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatCurrency, formatDate } from "@/lib/format";
import { INVOICE_STATUS_VARIANT } from "@/lib/status-badges";
import type { StudentFinanceSummary } from "@/lib/supabase/types";

export function FinancialsTab({ financeSummary }: { financeSummary: StudentFinanceSummary }) {
  return (
    <div className="flex flex-col gap-6">
      <Card className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm ring-0">
        <CardHeader className="flex flex-row items-center justify-between px-0 pt-0">
          <div>
            <CardTitle>Total Outstanding Balance</CardTitle>
            <CardDescription>Sum of every unpaid balance across all invoices</CardDescription>
          </div>
          <span className="font-heading text-2xl font-bold text-slate-800">
            {formatCurrency(financeSummary.total_outstanding)}
          </span>
        </CardHeader>
      </Card>

      <Card className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm ring-0">
        <CardHeader className="px-0 pt-0">
          <CardTitle>Invoice History</CardTitle>
          <CardDescription>All invoices issued to this student</CardDescription>
        </CardHeader>
        <CardContent className="px-0 pb-0">
          {financeSummary.invoices.length === 0 ? (
            <EmptyState icon={Receipt} title="No invoices found" />
          ) : (
            <div className="overflow-hidden rounded-xl ring-1 ring-slate-100">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Invoice ID</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Due Date</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {financeSummary.invoices.map((invoice) => (
                    <TableRow key={invoice.id}>
                      <TableCell className="font-mono text-xs text-slate-500">
                        {invoice.id.slice(0, 8).toUpperCase()}
                      </TableCell>
                      <TableCell className="font-medium">{invoice.description}</TableCell>
                      <TableCell className="text-slate-600">{formatCurrency(invoice.amount_due)}</TableCell>
                      <TableCell className="text-slate-600">{formatDate(invoice.due_date)}</TableCell>
                      <TableCell>
                        <Badge variant={INVOICE_STATUS_VARIANT[invoice.status]} className="capitalize">
                          {invoice.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
