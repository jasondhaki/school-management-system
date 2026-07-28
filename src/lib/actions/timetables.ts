"use server";

import { revalidatePath } from "next/cache";
import { createServiceRoleClient } from "@/lib/supabase/server";
import type { DayOfWeek, TimetableWithDetails } from "@/lib/supabase/types";
import { timetableSchema, blankToNull, isValidUuid } from "@/lib/validation";
import type { ActionResult } from "@/lib/actions/types";

type TimetableRow = {
  id: string;
  subject_id: string;
  teacher_id: string | null;
  day_of_week: DayOfWeek;
  start_time: string;
  end_time: string;
  room_number: string;
  subjects: { name: string } | null;
  personnel: { name: string } | null;
};

type ConflictRow = {
  teacher_id: string | null;
  room_number: string;
  start_time: string;
  end_time: string;
};

/** Postgres `time` columns come back as "HH:MM:SS"; form values are "HH:MM". */
function toHm(time: string): string {
  return time.slice(0, 5);
}

export async function listTimetables(): Promise<TimetableWithDetails[]> {
  const supabase = createServiceRoleClient();
  const { data, error } = await supabase
    .from("timetables")
    .select(
      "id, subject_id, teacher_id, day_of_week, start_time, end_time, room_number, subjects(name), personnel(name)"
    )
    .order("start_time", { ascending: true });

  if (error) throw new Error(error.message);

  return ((data ?? []) as unknown as TimetableRow[]).map((row) => ({
    id: row.id,
    subject_id: row.subject_id,
    teacher_id: row.teacher_id,
    day_of_week: row.day_of_week,
    start_time: row.start_time,
    end_time: row.end_time,
    room_number: row.room_number,
    subject_name: row.subjects?.name ?? "Unknown Subject",
    teacher_name: row.personnel?.name ?? null,
  }));
}

export async function createTimetable(input: unknown): Promise<ActionResult> {
  const parsed = timetableSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const { day_of_week, start_time, end_time, room_number, subject_id } = parsed.data;
  const teacherId = blankToNull(parsed.data.teacher_id);

  try {
    const supabase = createServiceRoleClient();

    // Overlap validation: fetch every session already booked that day, then
    // check in-process whether the same teacher or the same room is double
    // booked for an overlapping window. Done before the insert so a conflict
    // blocks the write entirely.
    const { data: existing, error: fetchError } = await supabase
      .from("timetables")
      .select("teacher_id, room_number, start_time, end_time")
      .eq("day_of_week", day_of_week);

    if (fetchError) return { success: false, error: fetchError.message };

    const newStart = start_time;
    const newEnd = end_time;

    const conflict = ((existing ?? []) as ConflictRow[]).find((row) => {
      const overlaps = toHm(row.start_time) < newEnd && toHm(row.end_time) > newStart;
      if (!overlaps) return false;
      return (teacherId !== null && row.teacher_id === teacherId) || row.room_number === room_number;
    });

    if (conflict) {
      const teacherClash = teacherId !== null && conflict.teacher_id === teacherId;
      const window = `${toHm(conflict.start_time)}–${toHm(conflict.end_time)}`;
      return {
        success: false,
        error: teacherClash
          ? `This teacher is already booked on ${day_of_week} ${window}.`
          : `Room ${room_number} is already booked on ${day_of_week} ${window}.`,
      };
    }

    const { error } = await supabase.from("timetables").insert({
      subject_id,
      teacher_id: teacherId,
      day_of_week,
      start_time,
      end_time,
      room_number,
    });

    if (error) return { success: false, error: error.message };

    revalidatePath("/schedule");
    return { success: true, data: undefined };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Unexpected error" };
  }
}

export async function deleteTimetable(id: string): Promise<ActionResult> {
  if (!isValidUuid(id)) return { success: false, error: "Invalid timetable id" };

  try {
    const supabase = createServiceRoleClient();
    const { error } = await supabase.from("timetables").delete().eq("id", id);

    if (error) return { success: false, error: error.message };

    revalidatePath("/schedule");
    return { success: true, data: undefined };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Unexpected error" };
  }
}
