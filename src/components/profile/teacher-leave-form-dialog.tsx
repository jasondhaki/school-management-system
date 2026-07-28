"use client";

import { useEffect, useTransition } from "react";
import { useForm, Controller } from "react-hook-form";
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
import { Textarea } from "@/components/ui/textarea";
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
import type { TeacherLeaveRequest } from "@/lib/actions/teachers";

const LEAVE_TYPES = ["Sick Leave", "Personal Leave", "Vacation", "Conference", "Other"];

type LeaveFormValues = {
  leaveType: string;
  startDate: string;
  endDate: string;
  reason: string;
};

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

function formatDateRange(start: string, end: string): string {
  const startLabel = new Date(`${start}T00:00:00`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
  if (!end || end === start) return startLabel;
  const endLabel = new Date(`${end}T00:00:00`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
  return `${startLabel} – ${endLabel}`;
}

export function TeacherLeaveFormDialog({
  open,
  onOpenChange,
  onSubmitted,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmitted: (request: TeacherLeaveRequest) => void;
}) {
  const [isPending, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<LeaveFormValues>({
    defaultValues: { leaveType: "", startDate: today(), endDate: today(), reason: "" },
  });

  useEffect(() => {
    if (open) reset({ leaveType: "", startDate: today(), endDate: today(), reason: "" });
  }, [open, reset]);

  function onSubmit(values: LeaveFormValues) {
    startTransition(() => {
      onSubmitted({
        id: `local-${Date.now()}`,
        leaveType: values.leaveType,
        dateRange: formatDateRange(values.startDate, values.endDate),
        status: "pending",
        reason: values.reason.trim() || null,
      });
      onOpenChange(false);
    });
  }

  return (
    <Dialog open={open} onOpenChange={(next) => !isPending && onOpenChange(next)}>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogHeader>
            <DialogTitle>Apply for Leave</DialogTitle>
            <DialogDescription>Submit a leave request for approval.</DialogDescription>
          </DialogHeader>

          <FieldGroup className="py-4">
            <Field data-invalid={Boolean(errors.leaveType)}>
              <FieldLabel htmlFor="leave-type">Leave Type</FieldLabel>
              <FieldContent>
                <Controller
                  control={control}
                  name="leaveType"
                  rules={{ required: "Leave type is required" }}
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger id="leave-type" className="w-full" aria-invalid={Boolean(errors.leaveType)}>
                        <SelectValue placeholder="Select leave type" />
                      </SelectTrigger>
                      <SelectContent>
                        {LEAVE_TYPES.map((type) => (
                          <SelectItem key={type} value={type}>
                            {type}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                <FieldError errors={[errors.leaveType]} />
              </FieldContent>
            </Field>

            <div className="grid grid-cols-2 gap-4">
              <Field data-invalid={Boolean(errors.startDate)}>
                <FieldLabel htmlFor="leave-start">Start Date</FieldLabel>
                <FieldContent>
                  <Input
                    id="leave-start"
                    type="date"
                    aria-invalid={Boolean(errors.startDate)}
                    {...register("startDate", { required: "Required" })}
                  />
                  <FieldError errors={[errors.startDate]} />
                </FieldContent>
              </Field>

              <Field data-invalid={Boolean(errors.endDate)}>
                <FieldLabel htmlFor="leave-end">End Date</FieldLabel>
                <FieldContent>
                  <Input
                    id="leave-end"
                    type="date"
                    aria-invalid={Boolean(errors.endDate)}
                    {...register("endDate", { required: "Required" })}
                  />
                  <FieldError errors={[errors.endDate]} />
                </FieldContent>
              </Field>
            </div>

            <Field>
              <FieldLabel htmlFor="leave-reason">Reason</FieldLabel>
              <FieldContent>
                <Textarea id="leave-reason" placeholder="Briefly describe the reason..." rows={3} {...register("reason")} />
              </FieldContent>
            </Field>
          </FieldGroup>

          <DialogFooter>
            <Button type="button" variant="outline" disabled={isPending} onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Submitting..." : "Submit Request"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
