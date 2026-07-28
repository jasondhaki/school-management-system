"use client";

import { useEffect, useTransition } from "react";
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
import { invoiceSchema, type InvoiceFormValues } from "@/lib/validation";
import { createInvoice } from "@/lib/actions/invoices";
import type { Student } from "@/lib/supabase/types";

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

interface InvoiceFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  students: Student[];
  onSaved: () => void;
}

export function InvoiceFormDialog({
  open,
  onOpenChange,
  students,
  onSaved,
}: InvoiceFormDialogProps) {
  const [isPending, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    control,
    reset,
    setError,
    formState: { errors },
  } = useForm<InvoiceFormValues>({
    resolver: zodResolver(invoiceSchema),
    defaultValues: {
      student_id: "",
      description: "",
      amount_due: "",
      due_date: today(),
    },
  });

  useEffect(() => {
    if (open) {
      reset({ student_id: "", description: "", amount_due: "", due_date: today() });
    }
  }, [open, reset]);

  function onSubmit(values: InvoiceFormValues) {
    startTransition(async () => {
      const result = await createInvoice(values);

      if (!result.success) {
        setError("root", { message: result.error });
        toast.error(result.error);
        return;
      }

      onOpenChange(false);
      onSaved();
    });
  }

  return (
    <Dialog open={open} onOpenChange={(next) => !isPending && onOpenChange(next)}>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogHeader>
            <DialogTitle>New Invoice</DialogTitle>
            <DialogDescription>
              Generate a new invoice for a student.
            </DialogDescription>
          </DialogHeader>

          <FieldGroup className="py-4">
            <Field data-invalid={Boolean(errors.student_id)}>
              <FieldLabel htmlFor="invoice-student">Student</FieldLabel>
              <FieldContent>
                <Controller
                  control={control}
                  name="student_id"
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger
                        id="invoice-student"
                        className="w-full"
                        aria-invalid={Boolean(errors.student_id)}
                      >
                        <SelectValue placeholder="Select a student">
                          {(value: string | null) => {
                            const s = students.find((st) => st.id === value);
                            return s ? `${s.name} — ${s.grade}` : null;
                          }}
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        {students.map((student) => (
                          <SelectItem key={student.id} value={student.id}>
                            {student.name} — {student.grade}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                <FieldError errors={[errors.student_id]} />
              </FieldContent>
            </Field>

            <Field data-invalid={Boolean(errors.description)}>
              <FieldLabel htmlFor="invoice-description">Description</FieldLabel>
              <FieldContent>
                <Input
                  id="invoice-description"
                  placeholder="e.g. Fall Tuition 2026"
                  aria-invalid={Boolean(errors.description)}
                  {...register("description")}
                />
                <FieldError errors={[errors.description]} />
              </FieldContent>
            </Field>

            <Field data-invalid={Boolean(errors.amount_due)}>
              <FieldLabel htmlFor="invoice-amount">Amount Due</FieldLabel>
              <FieldContent>
                <Input
                  id="invoice-amount"
                  type="number"
                  inputMode="decimal"
                  step="any"
                  placeholder="0.00"
                  aria-invalid={Boolean(errors.amount_due)}
                  {...register("amount_due")}
                />
                <FieldError errors={[errors.amount_due]} />
              </FieldContent>
            </Field>

            <Field data-invalid={Boolean(errors.due_date)}>
              <FieldLabel htmlFor="invoice-due-date">Due Date</FieldLabel>
              <FieldContent>
                <Input
                  id="invoice-due-date"
                  type="date"
                  aria-invalid={Boolean(errors.due_date)}
                  {...register("due_date")}
                />
                <FieldError errors={[errors.due_date]} />
              </FieldContent>
            </Field>

            {errors.root && (
              <p className="text-sm text-destructive">{errors.root.message}</p>
            )}
          </FieldGroup>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={isPending}
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Creating..." : "Create Invoice"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
