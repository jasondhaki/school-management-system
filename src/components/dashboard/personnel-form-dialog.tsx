"use client";

import { useEffect, useTransition } from "react";
import { useForm } from "react-hook-form";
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
    defaultValues: { name: "", role: "", department: "" },
  });

  useEffect(() => {
    if (open) {
      reset(
        person
          ? { name: person.name, role: person.role, department: person.department }
          : { name: "", role: "", department: "" }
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
            <DialogTitle>{isEdit ? "Edit Personnel" : "Register Personnel"}</DialogTitle>
            <DialogDescription>
              {isEdit
                ? "Update this staff member's profile."
                : "Add a new staff member to the directory."}
            </DialogDescription>
          </DialogHeader>

          <FieldGroup className="py-4">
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
