"use client";

import { useState, useTransition } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
import { applicationSchema, type ApplicationFormValues } from "@/lib/validation";
import { GRADE_OPTIONS } from "@/lib/constants";
import { createApplication } from "@/lib/actions/applications";

export function EnrollmentForm() {
  const [submittedName, setSubmittedName] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    control,
    setError,
    formState: { errors },
  } = useForm<ApplicationFormValues>({
    resolver: zodResolver(applicationSchema),
    defaultValues: { student_name: "", grade_applied_for: "", parent_email: "" },
  });

  function onSubmit(values: ApplicationFormValues) {
    startTransition(async () => {
      const result = await createApplication(values);
      if (!result.success) {
        setError("root", { message: result.error });
        toast.error(result.error);
        return;
      }
      toast.success("Application submitted");
      setSubmittedName(values.student_name);
    });
  }

  if (submittedName) {
    return (
      <Card className="mx-auto w-full max-w-md">
        <CardContent className="flex flex-col items-center gap-3 py-10 text-center">
          <CheckCircle2 className="size-10 text-primary" />
          <h2 className="font-heading text-xl font-semibold">Application Submitted</h2>
          <p className="text-sm text-muted-foreground">
            Thanks for applying, {submittedName}! Our admissions team will
            review the application and follow up by email.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="mx-auto w-full max-w-md">
      <CardHeader>
        <CardTitle>Student Enrollment Application</CardTitle>
        <CardDescription>
          Fill out this form to apply for admission. Our team will review your
          application and reach out by email.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)}>
          <FieldGroup>
            <Field data-invalid={Boolean(errors.student_name)}>
              <FieldLabel htmlFor="enroll-student-name">Student Name</FieldLabel>
              <FieldContent>
                <Input
                  id="enroll-student-name"
                  placeholder="Full name"
                  aria-invalid={Boolean(errors.student_name)}
                  {...register("student_name")}
                />
                <FieldError errors={[errors.student_name]} />
              </FieldContent>
            </Field>

            <Field data-invalid={Boolean(errors.grade_applied_for)}>
              <FieldLabel htmlFor="enroll-grade">Grade Applying For</FieldLabel>
              <FieldContent>
                <Controller
                  control={control}
                  name="grade_applied_for"
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger
                        id="enroll-grade"
                        className="w-full"
                        aria-invalid={Boolean(errors.grade_applied_for)}
                      >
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
                <FieldError errors={[errors.grade_applied_for]} />
              </FieldContent>
            </Field>

            <Field data-invalid={Boolean(errors.parent_email)}>
              <FieldLabel htmlFor="enroll-parent-email">Parent Email</FieldLabel>
              <FieldContent>
                <Input
                  id="enroll-parent-email"
                  type="email"
                  placeholder="you@example.com"
                  aria-invalid={Boolean(errors.parent_email)}
                  {...register("parent_email")}
                />
                <FieldError errors={[errors.parent_email]} />
              </FieldContent>
            </Field>

            {errors.root && (
              <p className="text-sm text-destructive">{errors.root.message}</p>
            )}
          </FieldGroup>

          <Button type="submit" className="mt-6 w-full" disabled={isPending}>
            {isPending ? "Submitting..." : "Submit Application"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
