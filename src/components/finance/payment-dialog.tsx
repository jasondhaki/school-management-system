"use client";

import { useEffect, useState, useTransition } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import {
  Field,
  FieldContent,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { paymentSchema, type PaymentFormValues } from "@/lib/validation";
import { PAYMENT_METHOD_SUGGESTIONS } from "@/lib/constants";
import { getInvoiceWithPayments } from "@/lib/actions/invoices";
import { recordPayment } from "@/lib/actions/payments";
import { formatCurrency, formatDate } from "@/lib/format";
import type {
  InvoiceStatus,
  InvoiceWithPayments,
  InvoiceWithStudent,
  Personnel,
} from "@/lib/supabase/types";

const UNASSIGNED = "__unassigned__";

const STATUS_VARIANT: Record<InvoiceStatus, "default" | "secondary" | "outline"> = {
  pending: "outline",
  partial: "secondary",
  paid: "default",
};

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

interface PaymentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  invoice?: InvoiceWithStudent;
  recorders: Personnel[];
  onSaved: () => void;
}

export function PaymentDialog({
  open,
  onOpenChange,
  invoice,
  recorders,
  onSaved,
}: PaymentDialogProps) {
  const [detail, setDetail] = useState<InvoiceWithPayments | null>(null);
  const [loading, setLoading] = useState(false);
  const [isPending, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    control,
    reset,
    setError,
    formState: { errors },
  } = useForm<PaymentFormValues>({
    resolver: zodResolver(paymentSchema),
    defaultValues: {
      amount_paid: "",
      payment_date: today(),
      payment_method: "",
      recorded_by: "",
    },
  });

  useEffect(() => {
    if (open && invoice) {
      reset({ amount_paid: "", payment_date: today(), payment_method: "", recorded_by: "" });
      // Mark loading before kicking off the fetch for the newly opened invoice.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setLoading(true);
      getInvoiceWithPayments(invoice.id)
        .then(setDetail)
        .finally(() => setLoading(false));
    } else {
      setDetail(null);
    }
  }, [open, invoice, reset]);

  function onSubmit(values: PaymentFormValues) {
    if (!invoice) return;
    startTransition(async () => {
      const result = await recordPayment(invoice.id, values);

      if (!result.success) {
        setError("root", { message: result.error });
        toast.error(result.error);
        return;
      }

      onOpenChange(false);
      onSaved();
    });
  }

  const isPaid = detail?.status === "paid";

  return (
    <Dialog open={open} onOpenChange={(next) => !isPending && onOpenChange(next)}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{invoice?.description}</DialogTitle>
          <DialogDescription>
            {invoice?.student_name} — due {invoice ? formatDate(invoice.due_date) : ""}
          </DialogDescription>
        </DialogHeader>

        <div className="max-h-[60vh] overflow-y-auto pr-1 -mr-1">
          {loading || !detail ? (
            <div className="flex flex-col gap-2 py-4">
              <Skeleton className="h-5 w-full" />
              <Skeleton className="h-5 w-full" />
              <Skeleton className="h-5 w-2/3" />
            </div>
          ) : (
            <div className="flex flex-col gap-4 py-4">
              <div className="grid grid-cols-3 gap-4 rounded-xl bg-muted/50 p-4">
                <div>
                  <p className="text-xs font-medium text-muted-foreground">Amount Due</p>
                  <p className="mt-1 text-sm font-medium">{formatCurrency(detail.amount_due)}</p>
                </div>
                <div>
                  <p className="text-xs font-medium text-muted-foreground">Paid</p>
                  <p className="mt-1 text-sm font-medium">{formatCurrency(detail.total_paid)}</p>
                </div>
                <div>
                  <p className="text-xs font-medium text-muted-foreground">Balance</p>
                  <p className="mt-1 text-sm font-medium">
                    {formatCurrency(Math.max(detail.balance, 0))}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">Status</span>
                <Badge variant={STATUS_VARIANT[detail.status]} className="capitalize">
                  {detail.status}
                </Badge>
              </div>

              {detail.payments.length > 0 && (
                <div>
                  <p className="mb-2 text-sm font-medium">Payment History</p>
                  <div className="flex flex-col gap-2">
                    {detail.payments.map((p) => (
                      <div
                        key={p.id}
                        className="flex items-center justify-between rounded-lg border border-border px-3 py-2 text-sm"
                      >
                        <div>
                          <p className="font-medium">{formatCurrency(p.amount_paid)}</p>
                          <p className="text-xs text-muted-foreground">
                            {p.payment_method} · {formatDate(p.payment_date)}
                            {p.recorder_name ? ` · ${p.recorder_name}` : ""}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {!isPaid && (
                <>
                  <Separator />
                  <form id="record-payment-form" onSubmit={handleSubmit(onSubmit)}>
                    <FieldGroup>
                      <Field data-invalid={Boolean(errors.amount_paid)}>
                        <FieldLabel htmlFor="payment-amount">Amount</FieldLabel>
                        <FieldContent>
                          <Input
                            id="payment-amount"
                            type="number"
                            inputMode="decimal"
                            step="any"
                            placeholder="0.00"
                            aria-invalid={Boolean(errors.amount_paid)}
                            {...register("amount_paid")}
                          />
                          <FieldError errors={[errors.amount_paid]} />
                        </FieldContent>
                      </Field>

                      <Field data-invalid={Boolean(errors.payment_method)}>
                        <FieldLabel htmlFor="payment-method">Payment Method</FieldLabel>
                        <FieldContent>
                          <Input
                            id="payment-method"
                            list="payment-method-suggestions"
                            placeholder="e.g. Cash"
                            aria-invalid={Boolean(errors.payment_method)}
                            {...register("payment_method")}
                          />
                          <datalist id="payment-method-suggestions">
                            {PAYMENT_METHOD_SUGGESTIONS.map((m) => (
                              <option key={m} value={m} />
                            ))}
                          </datalist>
                          <FieldError errors={[errors.payment_method]} />
                        </FieldContent>
                      </Field>

                      <Field data-invalid={Boolean(errors.payment_date)}>
                        <FieldLabel htmlFor="payment-date">Payment Date</FieldLabel>
                        <FieldContent>
                          <Input
                            id="payment-date"
                            type="date"
                            aria-invalid={Boolean(errors.payment_date)}
                            {...register("payment_date")}
                          />
                          <FieldError errors={[errors.payment_date]} />
                        </FieldContent>
                      </Field>

                      <Field>
                        <FieldLabel htmlFor="payment-recorder">Recorded By</FieldLabel>
                        <FieldContent>
                          <Controller
                            control={control}
                            name="recorded_by"
                            render={({ field }) => (
                              <Select
                                value={field.value || UNASSIGNED}
                                onValueChange={(v) =>
                                  field.onChange(v === UNASSIGNED ? "" : v)
                                }
                              >
                                <SelectTrigger id="payment-recorder" className="w-full">
                                  <SelectValue placeholder="Unassigned">
                                    {(value: string | null) =>
                                      !value || value === UNASSIGNED
                                        ? "Unassigned"
                                        : recorders.find((r) => r.id === value)?.name
                                    }
                                  </SelectValue>
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value={UNASSIGNED}>Unassigned</SelectItem>
                                  {recorders.map((r) => (
                                    <SelectItem key={r.id} value={r.id}>
                                      {r.name}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            )}
                          />
                        </FieldContent>
                      </Field>

                      {errors.root && (
                        <p className="text-sm text-destructive">{errors.root.message}</p>
                      )}
                    </FieldGroup>
                  </form>
                </>
              )}
            </div>
          )}
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            disabled={isPending}
            onClick={() => onOpenChange(false)}
          >
            {isPaid ? "Close" : "Cancel"}
          </Button>
          {!isPaid && (
            <Button
              type="submit"
              form="record-payment-form"
              disabled={isPending || loading}
            >
              {isPending ? "Recording..." : "Record Payment"}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
