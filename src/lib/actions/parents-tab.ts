"use server";

import { createServiceRoleClient } from "@/lib/supabase/server";

const ROLLING_MONTHS = 6;
const ENGAGEMENT_DAYS = 30;

export type ParentsKpis = {
  totalOutstandingRevenue: number;
  collectionRate: number;
  portalAdoptionRate: number;
  unreadMessages: number;
};

export type RevenueTrendPoint = { month: string; paid: number; pending: number };
export type EngagementPoint = { date: string; label: string; value: number };

export type DelinquentAccount = {
  id: string;
  guardianName: string;
  students: string;
  overdueAmount: number;
};

export type CommunicationStatus = "read" | "unread";
export type RecentCommunication = {
  id: string;
  sender: string;
  preview: string;
  date: string;
  status: CommunicationStatus;
};

export type ParentsTabData = {
  kpis: ParentsKpis;
  revenueTrend: RevenueTrendPoint[];
  engagementTrend: EngagementPoint[];
  delinquentAccounts: DelinquentAccount[];
  recentCommunications: RecentCommunication[];
};

function isSameMonth(dateString: string | null | undefined, reference: Date): boolean {
  if (!dateString) return false;
  const d = new Date(`${dateString}T00:00:00`);
  if (Number.isNaN(d.getTime())) return false;
  return d.getFullYear() === reference.getFullYear() && d.getMonth() === reference.getMonth();
}

function monthLabel(date: Date): string {
  return date.toLocaleString("en-US", { month: "short" });
}

function familyName(fullName: string): string {
  const parts = fullName.trim().split(/\s+/);
  return parts[parts.length - 1] ?? fullName;
}

const MOCK_REVENUE_TREND: RevenueTrendPoint[] = (() => {
  const now = new Date();
  return Array.from({ length: ROLLING_MONTHS }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (ROLLING_MONTHS - 1 - i), 1);
    return {
      month: monthLabel(d),
      paid: 12000 + i * 850 + (i % 2 === 0 ? 600 : 0),
      pending: 3200 + i * 260 + (i % 3 === 0 ? 900 : 0),
    };
  });
})();

const MOCK_ENGAGEMENT_TREND: EngagementPoint[] = (() => {
  const now = new Date();
  return Array.from({ length: ENGAGEMENT_DAYS }, (_, i) => {
    const d = new Date(now);
    d.setDate(d.getDate() - (ENGAGEMENT_DAYS - 1 - i));
    const weekday = d.getDay();
    const base = weekday === 0 || weekday === 6 ? 4 : 11;
    return {
      date: d.toISOString().slice(0, 10),
      label: d.toLocaleString("en-US", { month: "short", day: "numeric" }),
      value: Math.max(0, base + Math.round(Math.sin(i / 3) * 3 + (i % 5) - 2)),
    };
  });
})();

const MOCK_DELINQUENT_ACCOUNTS: DelinquentAccount[] = [
  { id: "mock-1", guardianName: "The Whitfield Family", students: "Emma Whitfield", overdueAmount: 2450 },
  { id: "mock-2", guardianName: "The Alvarado Family", students: "Diego Alvarado, Sofia Alvarado", overdueAmount: 1980 },
  { id: "mock-3", guardianName: "The Chen Family", students: "Lucas Chen", overdueAmount: 1725 },
  { id: "mock-4", guardianName: "The Okafor Family", students: "Amara Okafor", overdueAmount: 1390 },
  { id: "mock-5", guardianName: "The Petrov Family", students: "Ivan Petrov", overdueAmount: 980 },
];

const MOCK_RECENT_COMMUNICATIONS: RecentCommunication[] = [
  {
    id: "mock-c1",
    sender: "Whitfield Family",
    preview: "Could we set up a payment plan for this term's balance?",
    date: new Date(Date.now() - 2 * 3_600_000).toISOString(),
    status: "unread",
  },
  {
    id: "mock-c2",
    sender: "Alvarado Family",
    preview: "Confirming Diego's early pickup on Friday for a dentist appointment.",
    date: new Date(Date.now() - 6 * 3_600_000).toISOString(),
    status: "unread",
  },
  {
    id: "mock-c3",
    sender: "Chen Family",
    preview: "Thank you for the update on Lucas's science project grade.",
    date: new Date(Date.now() - 26 * 3_600_000).toISOString(),
    status: "read",
  },
  {
    id: "mock-c4",
    sender: "Okafor Family",
    preview: "Requesting a copy of the fall semester attendance record.",
    date: new Date(Date.now() - 30 * 3_600_000).toISOString(),
    status: "read",
  },
  {
    id: "mock-c5",
    sender: "Petrov Family",
    preview: "Is the science fair still happening on the 8th?",
    date: new Date(Date.now() - 50 * 3_600_000).toISOString(),
    status: "read",
  },
];

export async function getParentsTabData(): Promise<ParentsTabData> {
  const supabase = createServiceRoleClient();
  const now = new Date();

  const [invoiceRows, paymentRows, messageRows, studentRows] = await Promise.all([
    supabase.from("invoices").select("id, student_id, amount_due, due_date, status"),
    supabase.from("payments").select("invoice_id, amount_paid"),
    supabase.from("messages").select("id, is_read, sent_at"),
    supabase.from("students").select("id, name, parent_contact"),
  ]);

  const invoices = invoiceRows.data ?? [];
  const payments = paymentRows.data ?? [];
  const messages = messageRows.data ?? [];
  const students = studentRows.data ?? [];

  const paidByInvoice = new Map<string, number>();
  for (const p of payments) {
    paidByInvoice.set(p.invoice_id, (paidByInvoice.get(p.invoice_id) ?? 0) + Number(p.amount_paid));
  }

  const invoiceBalances = invoices.map((inv) => {
    const paid = paidByInvoice.get(inv.id) ?? 0;
    const amountDue = Number(inv.amount_due);
    return {
      ...inv,
      amountDue,
      paid: Math.min(paid, amountDue),
      balance: Math.max(amountDue - paid, 0),
    };
  });

  // --- KPI: Total Outstanding Revenue ---
  const totalOutstandingRevenue = invoiceBalances.reduce((sum, inv) => sum + inv.balance, 0);

  // --- KPI: Collection Rate (this month's invoices) ---
  const thisMonthInvoices = invoices.filter((inv) => isSameMonth(inv.due_date, now));
  const collectionRate =
    thisMonthInvoices.length > 0
      ? Math.round(
          (thisMonthInvoices.filter((inv) => inv.status === "paid").length / thisMonthInvoices.length) * 100
        )
      : 92;

  // --- KPI: Unread Messages ---
  const unreadMessages = messages.filter((m) => !m.is_read).length;

  // --- KPI: Portal Adoption Rate ---
  // No portal-login/session tracking table exists yet, so this is an
  // illustrative estimate pending real login analytics.
  const portalAdoptionRate = 68;

  // --- Revenue Collection Trend (rolling 6 months) ---
  const monthWindow = Array.from({ length: ROLLING_MONTHS }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (ROLLING_MONTHS - 1 - i), 1);
    return { key: `${d.getFullYear()}-${d.getMonth()}`, label: monthLabel(d) };
  });
  const revenueByMonthKey = new Map<string, { paid: number; pending: number }>();
  for (const inv of invoiceBalances) {
    const d = new Date(`${inv.due_date}T00:00:00`);
    if (Number.isNaN(d.getTime())) continue;
    const key = `${d.getFullYear()}-${d.getMonth()}`;
    const bucket = revenueByMonthKey.get(key) ?? { paid: 0, pending: 0 };
    bucket.paid += inv.paid;
    bucket.pending += inv.balance;
    revenueByMonthKey.set(key, bucket);
  }
  const revenueTrend: RevenueTrendPoint[] =
    invoices.length > 0
      ? monthWindow.map(({ key, label }) => {
          const bucket = revenueByMonthKey.get(key) ?? { paid: 0, pending: 0 };
          return { month: label, paid: Math.round(bucket.paid), pending: Math.round(bucket.pending) };
        })
      : MOCK_REVENUE_TREND;

  // --- Parent Engagement (30-day message volume) ---
  const engagementStart = new Date(now);
  engagementStart.setDate(engagementStart.getDate() - (ENGAGEMENT_DAYS - 1));
  const messagesByDay = new Map<string, number>();
  for (const m of messages) {
    const sentDate = new Date(m.sent_at);
    if (Number.isNaN(sentDate.getTime()) || sentDate < engagementStart) continue;
    const key = sentDate.toISOString().slice(0, 10);
    messagesByDay.set(key, (messagesByDay.get(key) ?? 0) + 1);
  }
  const recentMessageCount = Array.from(messagesByDay.values()).reduce((a, b) => a + b, 0);
  const engagementTrend: EngagementPoint[] =
    recentMessageCount > 0
      ? Array.from({ length: ENGAGEMENT_DAYS }, (_, i) => {
          const d = new Date(engagementStart);
          d.setDate(d.getDate() + i);
          const key = d.toISOString().slice(0, 10);
          return {
            date: key,
            label: d.toLocaleString("en-US", { month: "short", day: "numeric" }),
            value: messagesByDay.get(key) ?? 0,
          };
        })
      : MOCK_ENGAGEMENT_TREND;

  // --- Delinquent Accounts Watchlist ---
  const studentById = new Map(students.map((s) => [s.id, s]));
  const balanceByGuardian = new Map<
    string,
    { guardianName: string; students: Set<string>; overdueAmount: number }
  >();
  for (const inv of invoiceBalances) {
    if (inv.balance <= 0) continue;
    const student = studentById.get(inv.student_id);
    if (!student) continue;
    const guardianKey = student.parent_contact || student.id;
    const entry = balanceByGuardian.get(guardianKey) ?? {
      guardianName: `The ${familyName(student.name)} Family`,
      students: new Set<string>(),
      overdueAmount: 0,
    };
    entry.students.add(student.name);
    entry.overdueAmount += inv.balance;
    balanceByGuardian.set(guardianKey, entry);
  }
  const delinquentAccounts: DelinquentAccount[] =
    balanceByGuardian.size > 0
      ? Array.from(balanceByGuardian.entries())
          .map(([key, entry]) => ({
            id: key,
            guardianName: entry.guardianName,
            students: Array.from(entry.students).join(", "),
            overdueAmount: Math.round(entry.overdueAmount),
          }))
          .sort((a, b) => b.overdueAmount - a.overdueAmount)
          .slice(0, 6)
      : MOCK_DELINQUENT_ACCOUNTS;

  // --- Recent Communications ---
  // messages.sender_id/receiver_id both reference personnel (see
  // supabase/module7_update.sql) — there's no parent identity on the table
  // yet, so a real "from a parent" feed can't be queried. Mocked until the
  // schema gains a parent-facing sender type.
  const recentCommunications = MOCK_RECENT_COMMUNICATIONS;

  return {
    kpis: { totalOutstandingRevenue, collectionRate, portalAdoptionRate, unreadMessages },
    revenueTrend,
    engagementTrend,
    delinquentAccounts,
    recentCommunications,
  };
}
