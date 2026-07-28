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
import { gradeSchema, type GradeFormValues } from "@/lib/validation";
import { createGrade, updateGrade } from "@/lib/actions/grades";
import type { GradeWithStudent, Student } from "@/lib/supabase/types";

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

interface GradeFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  subjectId: string;
  students: Student[];
  grade?: GradeWithStudent;
  defaultStudentId?: string;
  onSaved: () => void;
}

export function GradeFormDialog({
  open,
  onOpenChange,
  subjectId,
  students,
  grade,
  defaultStudentId,
  onSaved,
}: GradeFormDialogProps) {
  const isEdit = Boolean(grade);
  const [isPending, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    control,
    reset,
    setError,
    formState: { errors },
  } = useForm<GradeFormValues>({
    resolver: zodResolver(gradeSchema),
    defaultValues: {
      student_id: "",
      assessment_name: "",
      score: "",
      max_score: "100",
      date_recorded: today(),
    },
  });

  useEffect(() => {
    if (open) {
      reset(
        grade
          ? {
              student_id: grade.student_id,
              assessment_name: grade.assessment_name,
              score: String(grade.score),
              max_score: String(grade.max_score),
              date_recorded: grade.date_recorded,
            }
          : {
              student_id: defaultStudentId ?? "",
              assessment_name: "",
              score: "",
              max_score: "100",
              date_recorded: today(),
            }
      );
    }
  }, [open, grade, defaultStudentId, reset]);

  function onSubmit(values: GradeFormValues) {
    startTransition(async () => {
      const result = isEdit
        ? await updateGrade(grade!.id, values)
        : await createGrade(subjectId, values);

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
            <DialogTitle>{isEdit ? "Edit Grade" : "Record Grade"}</DialogTitle>
            <DialogDescription>
              {isEdit
                ? "Update this assessment's details."
                : "Add a new assessment score for a student in this subject."}
            </DialogDescription>
          </DialogHeader>

          <FieldGroup className="py-4">
            <Field data-invalid={Boolean(errors.student_id)}>
              <FieldLabel htmlFor="grade-student">Student</FieldLabel>
              <FieldContent>
                <Controller
                  control={control}
                  name="student_id"
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger
                        id="grade-student"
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

            <Field data-invalid={Boolean(errors.assessment_name)}>
              <FieldLabel htmlFor="grade-assessment">Assessment Name</FieldLabel>
              <FieldContent>
                <Input
                  id="grade-assessment"
                  placeholder="e.g. Midterm Exam"
                  aria-invalid={Boolean(errors.assessment_name)}
                  {...register("assessment_name")}
                />
                <FieldError errors={[errors.assessment_name]} />
              </FieldContent>
            </Field>

            <div className="grid grid-cols-2 gap-4">
              <Field data-invalid={Boolean(errors.score)}>
                <FieldLabel htmlFor="grade-score">Score</FieldLabel>
                <FieldContent>
                  <Input
                    id="grade-score"
                    type="number"
                    inputMode="decimal"
                    step="any"
                    aria-invalid={Boolean(errors.score)}
                    {...register("score")}
                  />
                  <FieldError errors={[errors.score]} />
                </FieldContent>
              </Field>

              <Field data-invalid={Boolean(errors.max_score)}>
                <FieldLabel htmlFor="grade-max-score">Max Score</FieldLabel>
                <FieldContent>
                  <Input
                    id="grade-max-score"
                    type="number"
                    inputMode="decimal"
                    step="any"
                    aria-invalid={Boolean(errors.max_score)}
                    {...register("max_score")}
                  />
                  <FieldError errors={[errors.max_score]} />
                </FieldContent>
              </Field>
            </div>

            <Field data-invalid={Boolean(errors.date_recorded)}>
              <FieldLabel htmlFor="grade-date">Date Recorded</FieldLabel>
              <FieldContent>
                <Input
                  id="grade-date"
                  type="date"
                  aria-invalid={Boolean(errors.date_recorded)}
                  {...register("date_recorded")}
                />
                <FieldError errors={[errors.date_recorded]} />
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
              {isPending ? "Saving..." : isEdit ? "Save Changes" : "Record Grade"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
