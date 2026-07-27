"use client";

import { useEffect, useTransition } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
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
import { studentSchema, type StudentFormValues } from "@/lib/validation";
import { GRADE_OPTIONS } from "@/lib/constants";
import { createStudent, updateStudent } from "@/lib/actions/students";
import type { Student } from "@/lib/supabase/types";

interface StudentFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  student?: Student;
  onSaved: () => void;
}

export function StudentFormDialog({
  open,
  onOpenChange,
  student,
  onSaved,
}: StudentFormDialogProps) {
  const isEdit = Boolean(student);
  const [isPending, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    control,
    reset,
    setError,
    formState: { errors },
  } = useForm<StudentFormValues>({
    resolver: zodResolver(studentSchema),
    defaultValues: { name: "", grade: "", parent_contact: "" },
  });

  useEffect(() => {
    if (open) {
      reset(
        student
          ? {
              name: student.name,
              grade: student.grade,
              parent_contact: student.parent_contact,
            }
          : { name: "", grade: "", parent_contact: "" }
      );
    }
  }, [open, student, reset]);

  function onSubmit(values: StudentFormValues) {
    startTransition(async () => {
      const result = isEdit
        ? await updateStudent(student!.id, values)
        : await createStudent(values);

      if (!result.success) {
        setError("root", { message: result.error });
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
            <DialogTitle>{isEdit ? "Edit Student" : "Register Student"}</DialogTitle>
            <DialogDescription>
              {isEdit
                ? "Update this student's profile."
                : "Add a new student to the directory."}
            </DialogDescription>
          </DialogHeader>

          <FieldGroup className="py-4">
            <Field data-invalid={Boolean(errors.name)}>
              <FieldLabel htmlFor="student-name">Full Name</FieldLabel>
              <FieldContent>
                <Input
                  id="student-name"
                  placeholder="e.g. Alex Johnson"
                  aria-invalid={Boolean(errors.name)}
                  {...register("name")}
                />
                <FieldError errors={[errors.name]} />
              </FieldContent>
            </Field>

            <Field data-invalid={Boolean(errors.grade)}>
              <FieldLabel htmlFor="student-grade">Grade</FieldLabel>
              <FieldContent>
                <Controller
                  control={control}
                  name="grade"
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger id="student-grade" className="w-full" aria-invalid={Boolean(errors.grade)}>
                        <SelectValue placeholder="Select a grade" />
                      </SelectTrigger>
                      <SelectContent>
                        {GRADE_OPTIONS.map((grade) => (
                          <SelectItem key={grade} value={grade}>
                            {grade}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                <FieldError errors={[errors.grade]} />
              </FieldContent>
            </Field>

            <Field data-invalid={Boolean(errors.parent_contact)}>
              <FieldLabel htmlFor="student-parent-contact">Parent Contact</FieldLabel>
              <FieldContent>
                <Input
                  id="student-parent-contact"
                  placeholder="Phone or email"
                  aria-invalid={Boolean(errors.parent_contact)}
                  {...register("parent_contact")}
                />
                <FieldError errors={[errors.parent_contact]} />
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
              {isPending ? "Saving..." : isEdit ? "Save Changes" : "Register"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
