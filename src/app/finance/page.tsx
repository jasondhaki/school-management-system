import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { listInvoices } from "@/lib/actions/invoices";
import { listStudents } from "@/lib/actions/students";
import { listPersonnel } from "@/lib/actions/personnel";
import { FinanceView } from "@/components/finance/finance-view";

export const dynamic = "force-dynamic";

export default async function FinancePage() {
  const [invoices, students, personnel] = await Promise.all([
    listInvoices(),
    listStudents(),
    listPersonnel(),
  ]);

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 p-4 sm:p-8">
      <Button
        variant="ghost"
        size="sm"
        className="w-fit"
        nativeButton={false}
        render={<Link href="/" />}
      >
        <ArrowLeft className="size-4" />
        Back to Directory
      </Button>

      <header>
        <h1 className="font-heading text-2xl font-semibold tracking-tight">
          Finance
        </h1>
        <p className="text-sm text-muted-foreground">
          Manage invoices and record student payments
        </p>
      </header>

      <FinanceView invoices={invoices} students={students} recorders={personnel} />
    </div>
  );
}
