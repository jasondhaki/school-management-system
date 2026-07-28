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
  FieldLegend,
  FieldSeparator,
  FieldSet,
} from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { studentSchema, type StudentFormValues } from "@/lib/validation";
import { GRADE_OPTIONS, BLOOD_GROUP_OPTIONS } from "@/lib/constants";
import { createStudent, updateStudent } from "@/lib/actions/students";
import type { Student } from "@/lib/supabase/types";

interface StudentFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  student?: Student;
  onSaved: () => void;
}

const emptyValues: StudentFormValues = {
  name: "",
  grade: "",
  parent_contact: "",
  date_of_birth: "",
  blood_group: "",
  medical_conditions: "",
  address: "",
  enrollment_date: "",
};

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
    defaultValues: emptyValues,
  });

  useEffect(() => {
    if (open) {
      reset(
        student
          ? {
              name: student.name,
              grade: student.grade,
              parent_contact: student.parent_contact,
              date_of_birth: student.date_of_birth ?? "",
              blood_group: student.blood_group ?? "",
              medical_conditions: student.medical_conditions ?? "",
              address: student.address ?? "",
              enrollment_date: student.enrollment_date ?? "",
            }
          : emptyValues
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
            <DialogTitle>{isEdit ? "Edit Student" : "Register Student"}</DialogTitle>
            <DialogDescription>
              {isEdit
                ? "Update this student's profile."
                : "Add a new student to the directory."}
            </DialogDescription>
          </DialogHeader>

          <div className="max-h-[60vh] overflow-y-auto py-4 pr-1 -mr-1">
            <FieldSet>
              <FieldLegend variant="label">Basic Info</FieldLegend>
              <FieldGroup>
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

                <Field data-invalid={Boolean(errors.date_of_birth)}>
                  <FieldLabel htmlFor="student-dob">Date of Birth</FieldLabel>
                  <FieldContent>
                    <Input
                      id="student-dob"
                      type="date"
                      aria-invalid={Boolean(errors.date_of_birth)}
                      {...register("date_of_birth")}
                    />
                    <FieldError errors={[errors.date_of_birth]} />
                  </FieldContent>
                </Field>

                <Field data-invalid={Boolean(errors.address)}>
                  <FieldLabel htmlFor="student-address">Address</FieldLabel>
                  <FieldContent>
                    <Textarea
                      id="student-address"
                      placeholder="Home address"
                      rows={2}
                      aria-invalid={Boolean(errors.address)}
                      {...register("address")}
                    />
                    <FieldError errors={[errors.address]} />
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
              </FieldGroup>
            </FieldSet>

            <FieldSeparator />

            <FieldSet>
              <FieldLegend variant="label">Health &amp; Safety</FieldLegend>
              <FieldGroup>
                <Field data-invalid={Boolean(errors.blood_group)}>
                  <FieldLabel htmlFor="student-blood-group">Blood Group</FieldLabel>
                  <FieldContent>
                    <Input
                      id="student-blood-group"
                      list="blood-group-suggestions"
                      placeholder="e.g. O+"
                      aria-invalid={Boolean(errors.blood_group)}
                      {...register("blood_group")}
                    />
                    <datalist id="blood-group-suggestions">
                      {BLOOD_GROUP_OPTIONS.map((bg) => (
                        <option key={bg} value={bg} />
                      ))}
                    </datalist>
                    <FieldError errors={[errors.blood_group]} />
                  </FieldContent>
                </Field>

                <Field data-invalid={Boolean(errors.medical_conditions)}>
                  <FieldLabel htmlFor="student-medical-conditions">Medical Conditions</FieldLabel>
                  <FieldContent>
                    <Textarea
                      id="student-medical-conditions"
                      placeholder="Allergies, conditions, medications..."
                      rows={2}
                      aria-invalid={Boolean(errors.medical_conditions)}
                      {...register("medical_conditions")}
                    />
                    <FieldError errors={[errors.medical_conditions]} />
                  </FieldContent>
                </Field>
              </FieldGroup>
            </FieldSet>

            <FieldSeparator />

            <FieldSet>
              <FieldLegend variant="label">Academic / Admin</FieldLegend>
              <FieldGroup>
                <Field data-invalid={Boolean(errors.enrollment_date)}>
                  <FieldLabel htmlFor="student-enrollment-date">Enrollment Date</FieldLabel>
                  <FieldContent>
                    <Input
                      id="student-enrollment-date"
                      type="date"
                      aria-invalid={Boolean(errors.enrollment_date)}
                      {...register("enrollment_date")}
                    />
                    <FieldError errors={[errors.enrollment_date]} />
                  </FieldContent>
                </Field>
              </FieldGroup>
            </FieldSet>

            {errors.root && (
              <p className="mt-4 text-sm text-destructive">{errors.root.message}</p>
            )}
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
              {isPending ? "Saving..." : isEdit ? "Save Changes" : "Register"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
