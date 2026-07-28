"use server";

import { revalidatePath } from "next/cache";
import { createServiceRoleClient } from "@/lib/supabase/server";
import type { InvoiceStatus } from "@/lib/supabase/types";
import { paymentSchema, blankToNull, isValidUuid } from "@/lib/validation";
import type { ActionResult } from "@/lib/actions/types";

export async function recordPayment(
  invoiceId: string,
  input: unknown
): Promise<ActionResult> {
  if (!isValidUuid(invoiceId)) return { success: false, error: "Invalid invoice id" };

  const parsed = paymentSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  try {
    const supabase = createServiceRoleClient();

    const { data: invoice, error: invoiceError } = await supabase
      .from("invoices")
      .select("id, student_id, amount_due")
      .eq("id", invoiceId)
      .maybeSingle();

    if (invoiceError) return { success: false, error: invoiceError.message };
    if (!invoice) return { success: false, error: "Invoice not found" };

    const { error: insertError } = await supabase.from("payments").insert({
      invoice_id: invoiceId,
      amount_paid: Number(parsed.data.amount_paid),
      payment_date: parsed.data.payment_date,
      payment_method: parsed.data.payment_method,
      recorded_by: blankToNull(parsed.data.recorded_by),
    });

    if (insertError) return { success: false, error: insertError.message };

    const { data: payments, error: paymentsError } = await supabase
      .from("payments")
      .select("amount_paid")
      .eq("invoice_id", invoiceId);

    if (paymentsError) {
      return {
        success: false,
        error: `Payment recorded, but could not recompute invoice status: ${paymentsError.message}`,
      };
    }

    const totalPaid = (payments ?? []).reduce((sum, p) => sum + Number(p.amount_paid), 0);
    const newStatus: InvoiceStatus =
      totalPaid >= invoice.amount_due ? "paid" : totalPaid > 0 ? "partial" : "pending";

    const { error: updateError } = await supabase
      .from("invoices")
      .update({ status: newStatus })
      .eq("id", invoiceId);

    if (updateError) {
      return {
        success: false,
        error: `Payment recorded, but updating the invoice status failed: ${updateError.message}`,
      };
    }

    revalidatePath("/finance");
    revalidatePath(`/students/${invoice.student_id}`);
    return { success: true, data: undefined };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Unexpected error" };
  }
}
