import Link from "next/link";
import { ArrowLeft, CalendarCheck, GraduationCap, ReceiptText, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getAnalyticsOverview } from "@/lib/actions/analytics";
import { formatCurrency } from "@/lib/format";
import { AttendanceTrendChart } from "@/components/analytics/attendance-trend-chart";
import { InvoiceStatusChart } from "@/components/analytics/invoice-status-chart";

export const dynamic = "force-dynamic";

export default async function AnalyticsPage() {
  const overview = await getAnalyticsOverview();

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
          Analytics
        </h1>
        <p className="text-sm text-muted-foreground">
          School-wide KPIs, attendance trends, and billing status at a glance
        </p>
      </header>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader>
            <CardDescription className="flex items-center gap-1.5">
              <GraduationCap className="size-4" /> Total Students
            </CardDescription>
            <CardTitle className="text-3xl">{overview.total_students}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription className="flex items-center gap-1.5">
              <Users className="size-4" /> Total Personnel
            </CardDescription>
            <CardTitle className="text-3xl">{overview.total_personnel}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription className="flex items-center gap-1.5">
              <ReceiptText className="size-4" /> Total Pending Revenue
            </CardDescription>
            <CardTitle className="text-3xl">
              {formatCurrency(overview.total_pending_revenue)}
            </CardTitle>
          </CardHeader>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-1.5">
              <CalendarCheck className="size-4" /> Attendance — Last 5 Days
            </CardTitle>
            <CardDescription>
              Percentage of students marked present each day
            </CardDescription>
          </CardHeader>
          <CardContent>
            <AttendanceTrendChart data={overview.attendance_trend} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-1.5">
              <ReceiptText className="size-4" /> Invoices — Paid vs Pending
            </CardTitle>
            <CardDescription>
              Share of invoices fully paid versus still outstanding
            </CardDescription>
          </CardHeader>
          <CardContent>
            <InvoiceStatusChart data={overview.invoice_breakdown} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
