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
import { subjectSchema, type SubjectFormValues } from "@/lib/validation";
import { createSubject, updateSubject } from "@/lib/actions/subjects";
import type { Personnel, SubjectWithTeacher } from "@/lib/supabase/types";

const UNASSIGNED = "__unassigned__";

interface SubjectFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  subject?: SubjectWithTeacher;
  teachers: Personnel[];
  onSaved: () => void;
}

export function SubjectFormDialog({
  open,
  onOpenChange,
  subject,
  teachers,
  onSaved,
}: SubjectFormDialogProps) {
  const isEdit = Boolean(subject);
  const [isPending, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    control,
    reset,
    setError,
    formState: { errors },
  } = useForm<SubjectFormValues>({
    resolver: zodResolver(subjectSchema),
    defaultValues: { name: "", teacher_id: "" },
  });

  useEffect(() => {
    if (open) {
      reset(
        subject
          ? { name: subject.name, teacher_id: subject.teacher_id ?? "" }
          : { name: "", teacher_id: "" }
      );
    }
  }, [open, subject, reset]);

  function onSubmit(values: SubjectFormValues) {
    startTransition(async () => {
      const result = isEdit
        ? await updateSubject(subject!.id, values)
        : await createSubject(values);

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
            <DialogTitle>{isEdit ? "Edit Subject" : "New Subject"}</DialogTitle>
            <DialogDescription>
              {isEdit
                ? "Update this subject's name or assigned teacher."
                : "Add a subject to start recording grades for it."}
            </DialogDescription>
          </DialogHeader>

          <FieldGroup className="py-4">
            <Field data-invalid={Boolean(errors.name)}>
              <FieldLabel htmlFor="subject-name">Subject Name</FieldLabel>
              <FieldContent>
                <Input
                  id="subject-name"
                  placeholder="e.g. Mathematics"
                  aria-invalid={Boolean(errors.name)}
                  {...register("name")}
                />
                <FieldError errors={[errors.name]} />
              </FieldContent>
            </Field>

            <Field>
              <FieldLabel htmlFor="subject-teacher">Teacher</FieldLabel>
              <FieldContent>
                <Controller
                  control={control}
                  name="teacher_id"
                  render={({ field }) => (
                    <Select
                      value={field.value || UNASSIGNED}
                      onValueChange={(v) => field.onChange(v === UNASSIGNED ? "" : v)}
                    >
                      <SelectTrigger id="subject-teacher" className="w-full">
                        <SelectValue placeholder="Unassigned">
                          {(value: string | null) =>
                            !value || value === UNASSIGNED
                              ? "Unassigned"
                              : teachers.find((t) => t.id === value)?.name
                          }
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value={UNASSIGNED}>Unassigned</SelectItem>
                        {teachers.map((teacher) => (
                          <SelectItem key={teacher.id} value={teacher.id}>
                            {teacher.name}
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
              {isPending ? "Saving..." : isEdit ? "Save Changes" : "Create Subject"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
