"use server";

import { createServiceRoleClient } from "@/lib/supabase/server";
import type { AnalyticsOverview, AttendanceTrendPoint } from "@/lib/supabase/types";

const ATTENDANCE_TREND_DAYS = 5;

function toDateString(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function lastNDates(n: number): string[] {
  const dates: string[] = [];
  const today = new Date();
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    dates.push(toDateString(d));
  }
  return dates;
}

function formatDayLabel(dateString: string): string {
  const [year, month, day] = dateString.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

export async function getAnalyticsOverview(): Promise<AnalyticsOverview> {
  const supabase = createServiceRoleClient();
  const dateRange = lastNDates(ATTENDANCE_TREND_DAYS);

  const [studentsCount, personnelCount, invoiceRows, paymentRows, attendanceRows] =
    await Promise.all([
      supabase.from("students").select("*", { count: "exact", head: true }),
      supabase.from("personnel").select("*", { count: "exact", head: true }),
      supabase.from("invoices").select("id, amount_due, status"),
      supabase.from("payments").select("invoice_id, amount_paid"),
      supabase
        .from("attendance")
        .select("date, status")
        .gte("date", dateRange[0])
        .lte("date", dateRange[dateRange.length - 1]),
    ]);

  if (studentsCount.error) throw new Error(studentsCount.error.message);
  if (personnelCount.error) throw new Error(personnelCount.error.message);
  if (invoiceRows.error) throw new Error(invoiceRows.error.message);
  if (paymentRows.error) throw new Error(paymentRows.error.message);
  if (attendanceRows.error) throw new Error(attendanceRows.error.message);

  const paidByInvoice = new Map<string, number>();
  for (const payment of paymentRows.data ?? []) {
    paidByInvoice.set(
      payment.invoice_id,
      (paidByInvoice.get(payment.invoice_id) ?? 0) + payment.amount_paid
    );
  }

  let totalPendingRevenue = 0;
  let paidInvoiceCount = 0;
  let pendingInvoiceCount = 0;

  for (const invoice of invoiceRows.data ?? []) {
    if (invoice.status === "paid") {
      paidInvoiceCount += 1;
      continue;
    }
    pendingInvoiceCount += 1;
    const paid = paidByInvoice.get(invoice.id) ?? 0;
    totalPendingRevenue += Math.max(invoice.amount_due - paid, 0);
  }

  const attendanceByDate = new Map(dateRange.map((date) => [date, { present: 0, total: 0 }]));
  for (const row of attendanceRows.data ?? []) {
    const bucket = attendanceByDate.get(row.date);
    if (!bucket) continue;
    bucket.total += 1;
    if (row.status === "present") bucket.present += 1;
  }

  const attendanceTrend: AttendanceTrendPoint[] = dateRange.map((date) => {
    const bucket = attendanceByDate.get(date)!;
    return {
      date,
      label: formatDayLabel(date),
      present_percentage:
        bucket.total === 0 ? 0 : Math.round((bucket.present / bucket.total) * 1000) / 10,
    };
  });

  return {
    total_students: studentsCount.count ?? 0,
    total_personnel: personnelCount.count ?? 0,
    total_pending_revenue: totalPendingRevenue,
    attendance_trend: attendanceTrend,
    invoice_breakdown: {
      paid: paidInvoiceCount,
      pending: pendingInvoiceCount,
    },
  };
}
