"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { InvoiceFormDialog } from "@/components/finance/invoice-form-dialog";
import { PaymentDialog } from "@/components/finance/payment-dialog";
import { formatCurrency, formatDate } from "@/lib/format";
import type { InvoiceStatus, InvoiceWithStudent, Personnel, Student } from "@/lib/supabase/types";

const STATUS_VARIANT: Record<InvoiceStatus, "default" | "secondary" | "outline"> = {
  pending: "outline",
  partial: "secondary",
  paid: "default",
};

function InvoicesTable({
  invoices,
  onRecordPayment,
}: {
  invoices: InvoiceWithStudent[];
  onRecordPayment: (invoice: InvoiceWithStudent) => void;
}) {
  if (invoices.length === 0) {
    return (
      <div className="flex h-24 items-center justify-center text-sm text-muted-foreground">
        No invoices in this view.
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl ring-1 ring-foreground/10">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Student</TableHead>
            <TableHead>Description</TableHead>
            <TableHead>Amount Due</TableHead>
            <TableHead>Due Date</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="w-36" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {invoices.map((invoice) => (
            <TableRow key={invoice.id}>
              <TableCell className="font-medium">{invoice.student_name}</TableCell>
              <TableCell>{invoice.description}</TableCell>
              <TableCell>{formatCurrency(invoice.amount_due)}</TableCell>
              <TableCell className="text-muted-foreground">
                {formatDate(invoice.due_date)}
              </TableCell>
              <TableCell>
                <Badge variant={STATUS_VARIANT[invoice.status]} className="capitalize">
                  {invoice.status}
                </Badge>
              </TableCell>
              <TableCell>
                <Button size="sm" variant="outline" onClick={() => onRecordPayment(invoice)}>
                  {invoice.status === "paid" ? "View" : "Record Payment"}
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

export function FinanceView({
  invoices,
  students,
  recorders,
}: {
  invoices: InvoiceWithStudent[];
  students: Student[];
  recorders: Personnel[];
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [invoiceFormOpen, setInvoiceFormOpen] = useState(false);
  const [payingInvoice, setPayingInvoice] = useState<InvoiceWithStudent | undefined>();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return invoices;
    return invoices.filter(
      (inv) =>
        inv.student_name.toLowerCase().includes(q) ||
        inv.description.toLowerCase().includes(q)
    );
  }, [invoices, query]);

  const counts = useMemo(() => {
    return invoices.reduce(
      (acc, inv) => {
        acc[inv.status] += 1;
        if (inv.status !== "paid") acc.outstanding += inv.amount_due;
        return acc;
      },
      { pending: 0, partial: 0, paid: 0, outstanding: 0 } as {
        pending: number;
        partial: number;
        paid: number;
        outstanding: number;
      }
    );
  }, [invoices]);

  function refresh() {
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Card>
          <CardHeader>
            <CardDescription>Outstanding</CardDescription>
            <CardTitle className="text-2xl">{formatCurrency(counts.outstanding)}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Pending</CardDescription>
            <CardTitle className="text-2xl">{counts.pending}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Partial</CardDescription>
            <CardTitle className="text-2xl">{counts.partial}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Paid</CardDescription>
            <CardTitle className="text-2xl">{counts.paid}</CardTitle>
          </CardHeader>
        </Card>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search invoices..."
            className="pl-8"
          />
        </div>
        <Button onClick={() => setInvoiceFormOpen(true)}>
          <Plus className="size-4" />
          New Invoice
        </Button>
      </div>

      <Tabs defaultValue="all">
        <TabsList>
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="pending">Pending</TabsTrigger>
          <TabsTrigger value="partial">Partial</TabsTrigger>
          <TabsTrigger value="paid">Paid</TabsTrigger>
        </TabsList>
        <TabsContent value="all" className="mt-4">
          <InvoicesTable invoices={filtered} onRecordPayment={setPayingInvoice} />
        </TabsContent>
        <TabsContent value="pending" className="mt-4">
          <InvoicesTable
            invoices={filtered.filter((i) => i.status === "pending")}
            onRecordPayment={setPayingInvoice}
          />
        </TabsContent>
        <TabsContent value="partial" className="mt-4">
          <InvoicesTable
            invoices={filtered.filter((i) => i.status === "partial")}
            onRecordPayment={setPayingInvoice}
          />
        </TabsContent>
        <TabsContent value="paid" className="mt-4">
          <InvoicesTable
            invoices={filtered.filter((i) => i.status === "paid")}
            onRecordPayment={setPayingInvoice}
          />
        </TabsContent>
      </Tabs>

      <InvoiceFormDialog
        open={invoiceFormOpen}
        onOpenChange={setInvoiceFormOpen}
        students={students}
        onSaved={() => {
          toast.success("Invoice created");
          refresh();
        }}
      />

      <PaymentDialog
        open={Boolean(payingInvoice)}
        onOpenChange={(next) => !next && setPayingInvoice(undefined)}
        invoice={payingInvoice}
        recorders={recorders}
        onSaved={() => {
          toast.success("Payment recorded");
          refresh();
        }}
      />
    </div>
  );
}
