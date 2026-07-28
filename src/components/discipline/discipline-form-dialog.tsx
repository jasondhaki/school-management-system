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
import { disciplineSchema, type DisciplineFormValues } from "@/lib/validation";
import {
  createDisciplineRecord,
  updateDisciplineRecord,
} from "@/lib/actions/discipline";
import type {
  DisciplineRecordWithStudent,
  Personnel,
  Student,
} from "@/lib/supabase/types";

const UNASSIGNED = "__unassigned__";

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

interface DisciplineFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  record?: DisciplineRecordWithStudent;
  students: Student[];
  reporters: Personnel[];
  defaultStudentId?: string;
  onSaved: () => void;
}

export function DisciplineFormDialog({
  open,
  onOpenChange,
  record,
  students,
  reporters,
  defaultStudentId,
  onSaved,
}: DisciplineFormDialogProps) {
  const isEdit = Boolean(record);
  const [isPending, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    control,
    reset,
    setError,
    formState: { errors },
  } = useForm<DisciplineFormValues>({
    resolver: zodResolver(disciplineSchema),
    defaultValues: {
      student_id: "",
      incident_date: today(),
      title: "",
      description: "",
      action_taken: "",
      reporter_id: "",
    },
  });

  useEffect(() => {
    if (open) {
      reset(
        record
          ? {
              student_id: record.student_id,
              incident_date: record.incident_date,
              title: record.title,
              description: record.description ?? "",
              action_taken: record.action_taken ?? "",
              reporter_id: record.reporter_id ?? "",
            }
          : {
              student_id: defaultStudentId ?? "",
              incident_date: today(),
              title: "",
              description: "",
              action_taken: "",
              reporter_id: "",
            }
      );
    }
  }, [open, record, defaultStudentId, reset]);

  function onSubmit(values: DisciplineFormValues) {
    startTransition(async () => {
      const result = isEdit
        ? await updateDisciplineRecord(record!.id, values)
        : await createDisciplineRecord(values);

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
      <DialogContent className="sm:max-w-lg">
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogHeader>
            <DialogTitle>{isEdit ? "Edit Incident" : "Log Incident"}</DialogTitle>
            <DialogDescription>
              {isEdit
                ? "Update this behavioral incident record."
                : "Record a new behavioral incident against a student."}
            </DialogDescription>
          </DialogHeader>

          <div className="max-h-[60vh] overflow-y-auto py-4 pr-1 -mr-1">
            <FieldGroup>
              <Field data-invalid={Boolean(errors.student_id)}>
                <FieldLabel htmlFor="discipline-student">Student</FieldLabel>
                <FieldContent>
                  <Controller
                    control={control}
                    name="student_id"
                    render={({ field }) => (
                      <Select value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger
                          id="discipline-student"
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

              <Field data-invalid={Boolean(errors.incident_date)}>
                <FieldLabel htmlFor="discipline-date">Incident Date</FieldLabel>
                <FieldContent>
                  <Input
                    id="discipline-date"
                    type="date"
                    aria-invalid={Boolean(errors.incident_date)}
                    {...register("incident_date")}
                  />
                  <FieldError errors={[errors.incident_date]} />
                </FieldContent>
              </Field>

              <Field data-invalid={Boolean(errors.title)}>
                <FieldLabel htmlFor="discipline-title">Title</FieldLabel>
                <FieldContent>
                  <Input
                    id="discipline-title"
                    placeholder="e.g. Disruptive behavior in class"
                    aria-invalid={Boolean(errors.title)}
                    {...register("title")}
                  />
                  <FieldError errors={[errors.title]} />
                </FieldContent>
              </Field>

              <Field data-invalid={Boolean(errors.description)}>
                <FieldLabel htmlFor="discipline-description">Description</FieldLabel>
                <FieldContent>
                  <Textarea
                    id="discipline-description"
                    placeholder="What happened?"
                    rows={3}
                    aria-invalid={Boolean(errors.description)}
                    {...register("description")}
                  />
                  <FieldError errors={[errors.description]} />
                </FieldContent>
              </Field>

              <Field data-invalid={Boolean(errors.action_taken)}>
                <FieldLabel htmlFor="discipline-action">Action Taken</FieldLabel>
                <FieldContent>
                  <Textarea
                    id="discipline-action"
                    placeholder="e.g. Verbal warning, parent contacted"
                    rows={2}
                    aria-invalid={Boolean(errors.action_taken)}
                    {...register("action_taken")}
                  />
                  <FieldError errors={[errors.action_taken]} />
                </FieldContent>
              </Field>

              <Field>
                <FieldLabel htmlFor="discipline-reporter">Reported By</FieldLabel>
                <FieldContent>
                  <Controller
                    control={control}
                    name="reporter_id"
                    render={({ field }) => (
                      <Select
                        value={field.value || UNASSIGNED}
                        onValueChange={(v) => field.onChange(v === UNASSIGNED ? "" : v)}
                      >
                        <SelectTrigger id="discipline-reporter" className="w-full">
                          <SelectValue placeholder="Unassigned">
                            {(value: string | null) =>
                              !value || value === UNASSIGNED
                                ? "Unassigned"
                                : reporters.find((r) => r.id === value)?.name
                            }
                          </SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value={UNASSIGNED}>Unassigned</SelectItem>
                          {reporters.map((reporter) => (
                            <SelectItem key={reporter.id} value={reporter.id}>
                              {reporter.name}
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
          </div>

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
              {isPending ? "Saving..." : isEdit ? "Save Changes" : "Log Incident"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
