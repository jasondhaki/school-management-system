"use client";

import { Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatCurrency } from "@/lib/format";
import type { DelinquentAccount } from "@/lib/actions/parents-tab";

export function DelinquentAccountsTable({ accounts }: { accounts: DelinquentAccount[] }) {
  if (accounts.length === 0) {
    return (
      <EmptyState
        icon={Send}
        title="No overdue balances"
        description="Every family is caught up on tuition and fees."
      />
    );
  }

  return (
    <div className="overflow-hidden rounded-xl ring-1 ring-slate-100">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Parent / Guardian</TableHead>
            <TableHead>Student(s)</TableHead>
            <TableHead>Overdue Amount</TableHead>
            <TableHead className="w-10" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {accounts.map((account) => (
            <TableRow key={account.id}>
              <TableCell className="font-medium">{account.guardianName}</TableCell>
              <TableCell className="text-slate-600">{account.students}</TableCell>
              <TableCell className="font-medium text-red-600">
                {formatCurrency(account.overdueAmount)}
              </TableCell>
              <TableCell>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => toast.success(`Reminder sent to ${account.guardianName}`)}
                >
                  <Send className="size-3.5" />
                  Send Reminder
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
