"use client";

import { useEffect, useTransition } from "react";
import { useForm } from "react-hook-form";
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
import { personnelSchema, type PersonnelFormValues } from "@/lib/validation";
import { ROLE_SUGGESTIONS, DEPARTMENT_SUGGESTIONS } from "@/lib/constants";
import { createPersonnel, updatePersonnel } from "@/lib/actions/personnel";
import type { Personnel } from "@/lib/supabase/types";

interface PersonnelFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  person?: Personnel;
  onSaved: () => void;
}

const emptyValues: PersonnelFormValues = {
  name: "",
  role: "",
  department: "",
  email: "",
  phone: "",
  hire_date: "",
  qualifications: "",
};

export function PersonnelFormDialog({
  open,
  onOpenChange,
  person,
  onSaved,
}: PersonnelFormDialogProps) {
  const isEdit = Boolean(person);
  const [isPending, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<PersonnelFormValues>({
    resolver: zodResolver(personnelSchema),
    defaultValues: emptyValues,
  });

  useEffect(() => {
    if (open) {
      reset(
        person
          ? {
              name: person.name,
              role: person.role,
              department: person.department,
              email: person.email ?? "",
              phone: person.phone ?? "",
              hire_date: person.hire_date ?? "",
              qualifications: person.qualifications ?? "",
            }
          : emptyValues
      );
    }
  }, [open, person, reset]);

  function onSubmit(values: PersonnelFormValues) {
    startTransition(async () => {
      const result = isEdit
        ? await updatePersonnel(person!.id, values)
        : await createPersonnel(values);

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
            <DialogTitle>{isEdit ? "Edit Personnel" : "Register Personnel"}</DialogTitle>
            <DialogDescription>
              {isEdit
                ? "Update this staff member's profile."
                : "Add a new staff member to the directory."}
            </DialogDescription>
          </DialogHeader>

          <div className="max-h-[60vh] overflow-y-auto py-4 pr-1 -mr-1">
            <FieldSet>
              <FieldLegend variant="label">Basic Info</FieldLegend>
              <FieldGroup>
                <Field data-invalid={Boolean(errors.name)}>
                  <FieldLabel htmlFor="personnel-name">Full Name</FieldLabel>
                  <FieldContent>
                    <Input
                      id="personnel-name"
                      placeholder="e.g. Jamie Rivera"
                      aria-invalid={Boolean(errors.name)}
                      {...register("name")}
                    />
                    <FieldError errors={[errors.name]} />
                  </FieldContent>
                </Field>

                <Field data-invalid={Boolean(errors.role)}>
                  <FieldLabel htmlFor="personnel-role">Role</FieldLabel>
                  <FieldContent>
                    <Input
                      id="personnel-role"
                      list="role-suggestions"
                      placeholder="e.g. Teacher"
                      aria-invalid={Boolean(errors.role)}
                      {...register("role")}
                    />
                    <datalist id="role-suggestions">
                      {ROLE_SUGGESTIONS.map((role) => (
                        <option key={role} value={role} />
                      ))}
                    </datalist>
                    <FieldError errors={[errors.role]} />
                  </FieldContent>
                </Field>
              </FieldGroup>
            </FieldSet>

            <FieldSeparator />

            <FieldSet>
              <FieldLegend variant="label">Contact</FieldLegend>
              <FieldGroup>
                <Field data-invalid={Boolean(errors.email)}>
                  <FieldLabel htmlFor="personnel-email">Email</FieldLabel>
                  <FieldContent>
                    <Input
                      id="personnel-email"
                      type="email"
                      placeholder="name@school.edu"
                      aria-invalid={Boolean(errors.email)}
                      {...register("email")}
                    />
                    <FieldError errors={[errors.email]} />
                  </FieldContent>
                </Field>

                <Field data-invalid={Boolean(errors.phone)}>
                  <FieldLabel htmlFor="personnel-phone">Phone</FieldLabel>
                  <FieldContent>
                    <Input
                      id="personnel-phone"
                      type="tel"
                      placeholder="Phone number"
                      aria-invalid={Boolean(errors.phone)}
                      {...register("phone")}
                    />
                    <FieldError errors={[errors.phone]} />
                  </FieldContent>
                </Field>
              </FieldGroup>
            </FieldSet>

            <FieldSeparator />

            <FieldSet>
              <FieldLegend variant="label">Employment</FieldLegend>
              <FieldGroup>
                <Field data-invalid={Boolean(errors.department)}>
                  <FieldLabel htmlFor="personnel-department">Department</FieldLabel>
                  <FieldContent>
                    <Input
                      id="personnel-department"
                      list="department-suggestions"
                      placeholder="e.g. Mathematics"
                      aria-invalid={Boolean(errors.department)}
                      {...register("department")}
                    />
                    <datalist id="department-suggestions">
                      {DEPARTMENT_SUGGESTIONS.map((dept) => (
                        <option key={dept} value={dept} />
                      ))}
                    </datalist>
                    <FieldError errors={[errors.department]} />
                  </FieldContent>
                </Field>

                <Field data-invalid={Boolean(errors.hire_date)}>
                  <FieldLabel htmlFor="personnel-hire-date">Hire Date</FieldLabel>
                  <FieldContent>
                    <Input
                      id="personnel-hire-date"
                      type="date"
                      aria-invalid={Boolean(errors.hire_date)}
                      {...register("hire_date")}
                    />
                    <FieldError errors={[errors.hire_date]} />
                  </FieldContent>
                </Field>

                <Field data-invalid={Boolean(errors.qualifications)}>
                  <FieldLabel htmlFor="personnel-qualifications">Qualifications</FieldLabel>
                  <FieldContent>
                    <Textarea
                      id="personnel-qualifications"
                      placeholder="Degrees, certifications..."
                      rows={2}
                      aria-invalid={Boolean(errors.qualifications)}
                      {...register("qualifications")}
                    />
                    <FieldError errors={[errors.qualifications]} />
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
