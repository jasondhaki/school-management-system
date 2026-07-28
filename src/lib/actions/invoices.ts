"use server";

import { revalidatePath } from "next/cache";
import { createServiceRoleClient } from "@/lib/supabase/server";
import type {
  Invoice,
  InvoiceWithPayments,
  InvoiceWithStudent,
  PaymentWithRecorder,
  StudentFinanceSummary,
} from "@/lib/supabase/types";
import { invoiceSchema, isValidUuid } from "@/lib/validation";
import type { ActionResult } from "@/lib/actions/types";

type PaymentRow = {
  id: string;
  invoice_id: string;
  amount_paid: number;
  payment_date: string;
  payment_method: string;
  recorded_by: string | null;
  personnel: { name: string } | null;
};

function toPaymentWithRecorder(row: PaymentRow): PaymentWithRecorder {
  return {
    id: row.id,
    invoice_id: row.invoice_id,
    amount_paid: row.amount_paid,
    payment_date: row.payment_date,
    payment_method: row.payment_method,
    recorded_by: row.recorded_by,
    recorder_name: row.personnel?.name ?? null,
  };
}

export async function listInvoices(): Promise<InvoiceWithStudent[]> {
  const supabase = createServiceRoleClient();
  const { data, error } = await supabase
    .from("invoices")
    .select("id, student_id, description, amount_due, due_date, status, created_at, students(name)")
    .order("due_date", { ascending: true });

  if (error) throw new Error(error.message);

  return ((data ?? []) as unknown as Array<Invoice & { students: { name: string } | null }>).map(
    (row) => ({
      id: row.id,
      student_id: row.student_id,
      description: row.description,
      amount_due: row.amount_due,
      due_date: row.due_date,
      status: row.status,
      created_at: row.created_at,
      student_name: row.students?.name ?? "Unknown Student",
    })
  );
}

export async function createInvoice(input: unknown): Promise<ActionResult> {
  const parsed = invoiceSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  try {
    const supabase = createServiceRoleClient();
    const { error } = await supabase.from("invoices").insert({
      student_id: parsed.data.student_id,
      description: parsed.data.description,
      amount_due: Number(parsed.data.amount_due),
      due_date: parsed.data.due_date,
    });

    if (error) return { success: false, error: error.message };

    revalidatePath("/finance");
    revalidatePath(`/students/${parsed.data.student_id}`);
    return { success: true, data: undefined };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Unexpected error" };
  }
}

export async function getInvoiceWithPayments(
  invoiceId: string
): Promise<InvoiceWithPayments | null> {
  if (!isValidUuid(invoiceId)) return null;

  const supabase = createServiceRoleClient();
  const { data: invoice, error: invoiceError } = await supabase
    .from("invoices")
    .select("*")
    .eq("id", invoiceId)
    .maybeSingle();

  if (invoiceError) throw new Error(invoiceError.message);
  if (!invoice) return null;

  const { data: payments, error: paymentsError } = await supabase
    .from("payments")
    .select("id, invoice_id, amount_paid, payment_date, payment_method, recorded_by, personnel(name)")
    .eq("invoice_id", invoiceId)
    .order("payment_date", { ascending: false });

  if (paymentsError) throw new Error(paymentsError.message);

  const paymentRows = ((payments ?? []) as unknown as PaymentRow[]).map(toPaymentWithRecorder);
  const totalPaid = paymentRows.reduce((sum, p) => sum + p.amount_paid, 0);

  return {
    ...(invoice as Invoice),
    payments: paymentRows,
    total_paid: totalPaid,
    balance: invoice.amount_due - totalPaid,
  };
}

export async function getStudentFinanceSummary(
  studentId: string
): Promise<StudentFinanceSummary> {
  if (!isValidUuid(studentId)) {
    return { invoices: [], payments: [], total_outstanding: 0 };
  }

  const supabase = createServiceRoleClient();
  const { data: invoiceRows, error: invoiceError } = await supabase
    .from("invoices")
    .select("*")
    .eq("student_id", studentId)
    .order("due_date", { ascending: false });

  if (invoiceError) throw new Error(invoiceError.message);

  const invoices = (invoiceRows ?? []) as Invoice[];
  if (invoices.length === 0) {
    return { invoices: [], payments: [], total_outstanding: 0 };
  }

  const invoiceIds = invoices.map((inv) => inv.id);
  const { data: paymentRows, error: paymentsError } = await supabase
    .from("payments")
    .select("id, invoice_id, amount_paid, payment_date, payment_method, recorded_by, personnel(name)")
    .in("invoice_id", invoiceIds)
    .order("payment_date", { ascending: false });

  if (paymentsError) throw new Error(paymentsError.message);

  const allPayments = ((paymentRows ?? []) as unknown as PaymentRow[]).map(toPaymentWithRecorder);
  const paymentsByInvoice = new Map<string, PaymentWithRecorder[]>();
  for (const payment of allPayments) {
    const list = paymentsByInvoice.get(payment.invoice_id) ?? [];
    list.push(payment);
    paymentsByInvoice.set(payment.invoice_id, list);
  }

  const invoicesWithPayments: InvoiceWithPayments[] = invoices.map((invoice) => {
    const invoicePayments = paymentsByInvoice.get(invoice.id) ?? [];
    const totalPaid = invoicePayments.reduce((sum, p) => sum + p.amount_paid, 0);
    return {
      ...invoice,
      payments: invoicePayments,
      total_paid: totalPaid,
      balance: invoice.amount_due - totalPaid,
    };
  });

  const totalOutstanding = invoicesWithPayments.reduce(
    (sum, inv) => sum + Math.max(inv.balance, 0),
    0
  );

  const descriptionByInvoice = new Map(invoices.map((inv) => [inv.id, inv.description]));
  const payments = allPayments.map((payment) => ({
    ...payment,
    invoice_description: descriptionByInvoice.get(payment.invoice_id) ?? "Unknown Invoice",
  }));

  return {
    invoices: invoicesWithPayments,
    payments,
    total_outstanding: totalOutstanding,
  };
}
