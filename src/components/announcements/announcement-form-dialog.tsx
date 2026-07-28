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
import { announcementSchema, type AnnouncementFormValues } from "@/lib/validation";
import { createAnnouncement } from "@/lib/actions/announcements";
import { TARGET_AUDIENCE_OPTIONS } from "@/lib/constants";
import type { Personnel } from "@/lib/supabase/types";

const UNASSIGNED = "__unassigned__";

const AUDIENCE_LABELS: Record<(typeof TARGET_AUDIENCE_OPTIONS)[number], string> = {
  all: "Everyone",
  teachers: "Teachers",
  parents: "Parents",
};

interface AnnouncementFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  authors: Personnel[];
  onSaved: () => void;
}

export function AnnouncementFormDialog({
  open,
  onOpenChange,
  authors,
  onSaved,
}: AnnouncementFormDialogProps) {
  const [isPending, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    control,
    reset,
    setError,
    formState: { errors },
  } = useForm<AnnouncementFormValues>({
    resolver: zodResolver(announcementSchema),
    defaultValues: {
      title: "",
      content: "",
      target_audience: "all",
      posted_by: "",
    },
  });

  useEffect(() => {
    if (open) {
      reset({ title: "", content: "", target_audience: "all", posted_by: "" });
    }
  }, [open, reset]);

  function onSubmit(values: AnnouncementFormValues) {
    startTransition(async () => {
      const result = await createAnnouncement(values);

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
            <DialogTitle>New Announcement</DialogTitle>
            <DialogDescription>
              Publish a notice to the school community.
            </DialogDescription>
          </DialogHeader>

          <div className="max-h-[60vh] overflow-y-auto py-4 pr-1 -mr-1">
            <FieldGroup>
              <Field data-invalid={Boolean(errors.title)}>
                <FieldLabel htmlFor="announcement-title">Title</FieldLabel>
                <FieldContent>
                  <Input
                    id="announcement-title"
                    placeholder="e.g. Half-term break schedule"
                    aria-invalid={Boolean(errors.title)}
                    {...register("title")}
                  />
                  <FieldError errors={[errors.title]} />
                </FieldContent>
              </Field>

              <Field data-invalid={Boolean(errors.content)}>
                <FieldLabel htmlFor="announcement-content">Content</FieldLabel>
                <FieldContent>
                  <Textarea
                    id="announcement-content"
                    placeholder="Write the announcement..."
                    rows={5}
                    aria-invalid={Boolean(errors.content)}
                    {...register("content")}
                  />
                  <FieldError errors={[errors.content]} />
                </FieldContent>
              </Field>

              <Field data-invalid={Boolean(errors.target_audience)}>
                <FieldLabel htmlFor="announcement-audience">Audience</FieldLabel>
                <FieldContent>
                  <Controller
                    control={control}
                    name="target_audience"
                    render={({ field }) => (
                      <Select value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger
                          id="announcement-audience"
                          className="w-full"
                          aria-invalid={Boolean(errors.target_audience)}
                        >
                          <SelectValue placeholder="Select an audience" />
                        </SelectTrigger>
                        <SelectContent>
                          {TARGET_AUDIENCE_OPTIONS.map((audience) => (
                            <SelectItem key={audience} value={audience}>
                              {AUDIENCE_LABELS[audience]}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                  <FieldError errors={[errors.target_audience]} />
                </FieldContent>
              </Field>

              <Field>
                <FieldLabel htmlFor="announcement-author">Posted By</FieldLabel>
                <FieldContent>
                  <Controller
                    control={control}
                    name="posted_by"
                    render={({ field }) => (
                      <Select
                        value={field.value || UNASSIGNED}
                        onValueChange={(v) => field.onChange(v === UNASSIGNED ? "" : v)}
                      >
                        <SelectTrigger id="announcement-author" className="w-full">
                          <SelectValue placeholder="Unassigned" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value={UNASSIGNED}>Unassigned</SelectItem>
                          {authors.map((author) => (
                            <SelectItem key={author.id} value={author.id}>
                              {author.name}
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
              {isPending ? "Publishing..." : "Publish"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
