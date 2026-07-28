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
import { timetableSchema, type TimetableFormValues } from "@/lib/validation";
import { createTimetable } from "@/lib/actions/timetables";
import { DAY_OF_WEEK_OPTIONS } from "@/lib/constants";
import type { Personnel, SubjectWithTeacher } from "@/lib/supabase/types";

const UNASSIGNED = "__unassigned__";

interface ScheduleFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  subjects: SubjectWithTeacher[];
  teachers: Personnel[];
  onSaved: () => void;
}

export function ScheduleFormDialog({
  open,
  onOpenChange,
  subjects,
  teachers,
  onSaved,
}: ScheduleFormDialogProps) {
  const [isPending, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    control,
    reset,
    setError,
    formState: { errors },
  } = useForm<TimetableFormValues>({
    resolver: zodResolver(timetableSchema),
    defaultValues: {
      subject_id: "",
      teacher_id: "",
      day_of_week: "Monday",
      start_time: "09:00",
      end_time: "10:00",
      room_number: "",
    },
  });

  useEffect(() => {
    if (open) {
      reset({
        subject_id: "",
        teacher_id: "",
        day_of_week: "Monday",
        start_time: "09:00",
        end_time: "10:00",
        room_number: "",
      });
    }
  }, [open, reset]);

  function onSubmit(values: TimetableFormValues) {
    startTransition(async () => {
      const result = await createTimetable(values);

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
            <DialogTitle>Add Class Session</DialogTitle>
            <DialogDescription>
              Schedule a class on the weekly timetable. The teacher and room must be free for
              the selected time window.
            </DialogDescription>
          </DialogHeader>

          <div className="max-h-[60vh] overflow-y-auto py-4 pr-1 -mr-1">
            <FieldGroup>
              <Field data-invalid={Boolean(errors.subject_id)}>
                <FieldLabel htmlFor="schedule-subject">Subject</FieldLabel>
                <FieldContent>
                  <Controller
                    control={control}
                    name="subject_id"
                    render={({ field }) => (
                      <Select value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger
                          id="schedule-subject"
                          className="w-full"
                          aria-invalid={Boolean(errors.subject_id)}
                        >
                          <SelectValue placeholder="Select a subject" />
                        </SelectTrigger>
                        <SelectContent>
                          {subjects.map((subject) => (
                            <SelectItem key={subject.id} value={subject.id}>
                              {subject.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                  <FieldError errors={[errors.subject_id]} />
                </FieldContent>
              </Field>

              <Field data-invalid={Boolean(errors.teacher_id)}>
                <FieldLabel htmlFor="schedule-teacher">Teacher</FieldLabel>
                <FieldContent>
                  <Controller
                    control={control}
                    name="teacher_id"
                    render={({ field }) => (
                      <Select
                        value={field.value || UNASSIGNED}
                        onValueChange={(v) => field.onChange(v === UNASSIGNED ? "" : v)}
                      >
                        <SelectTrigger id="schedule-teacher" className="w-full">
                          <SelectValue placeholder="Unassigned" />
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
                  <FieldError errors={[errors.teacher_id]} />
                </FieldContent>
              </Field>

              <Field data-invalid={Boolean(errors.day_of_week)}>
                <FieldLabel htmlFor="schedule-day">Day</FieldLabel>
                <FieldContent>
                  <Controller
                    control={control}
                    name="day_of_week"
                    render={({ field }) => (
                      <Select value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger
                          id="schedule-day"
                          className="w-full"
                          aria-invalid={Boolean(errors.day_of_week)}
                        >
                          <SelectValue placeholder="Select a day" />
                        </SelectTrigger>
                        <SelectContent>
                          {DAY_OF_WEEK_OPTIONS.map((day) => (
                            <SelectItem key={day} value={day}>
                              {day}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                  <FieldError errors={[errors.day_of_week]} />
                </FieldContent>
              </Field>

              <div className="grid grid-cols-2 gap-4">
                <Field data-invalid={Boolean(errors.start_time)}>
                  <FieldLabel htmlFor="schedule-start">Start Time</FieldLabel>
                  <FieldContent>
                    <Input
                      id="schedule-start"
                      type="time"
                      aria-invalid={Boolean(errors.start_time)}
                      {...register("start_time")}
                    />
                    <FieldError errors={[errors.start_time]} />
                  </FieldContent>
                </Field>

                <Field data-invalid={Boolean(errors.end_time)}>
                  <FieldLabel htmlFor="schedule-end">End Time</FieldLabel>
                  <FieldContent>
                    <Input
                      id="schedule-end"
                      type="time"
                      aria-invalid={Boolean(errors.end_time)}
                      {...register("end_time")}
                    />
                    <FieldError errors={[errors.end_time]} />
                  </FieldContent>
                </Field>
              </div>

              <Field data-invalid={Boolean(errors.room_number)}>
                <FieldLabel htmlFor="schedule-room">Room Number</FieldLabel>
                <FieldContent>
                  <Input
                    id="schedule-room"
                    placeholder="e.g. 204"
                    aria-invalid={Boolean(errors.room_number)}
                    {...register("room_number")}
                  />
                  <FieldError errors={[errors.room_number]} />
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
              {isPending ? "Saving..." : "Add Class"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
