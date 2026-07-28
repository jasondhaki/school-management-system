"use server";

import { revalidatePath } from "next/cache";
import { createServiceRoleClient } from "@/lib/supabase/server";
import type { Personnel } from "@/lib/supabase/types";
import type { ActionResult } from "@/lib/actions/types";
import { personnelSchema, isValidUuid, blankToNull, type PersonnelFormValues } from "@/lib/validation";

function toPersonnelRow(values: PersonnelFormValues) {
  return {
    name: values.name,
    role: values.role,
    department: values.department,
    email: blankToNull(values.email),
    phone: blankToNull(values.phone),
    hire_date: blankToNull(values.hire_date),
    qualifications: blankToNull(values.qualifications),
  };
}

export async function listPersonnel(): Promise<Personnel[]> {
  const supabase = createServiceRoleClient();
  const { data, error } = await supabase
    .from("personnel")
    .select("*")
    .order("created_at", { ascending: true });

  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function getPersonnelById(id: string): Promise<Personnel | null> {
  if (!isValidUuid(id)) return null;

  const supabase = createServiceRoleClient();
  const { data, error } = await supabase
    .from("personnel")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data;
}

export async function createPersonnel(input: unknown): Promise<ActionResult> {
  const parsed = personnelSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  try {
    const supabase = createServiceRoleClient();
    const { error } = await supabase.from("personnel").insert(toPersonnelRow(parsed.data));

    if (error) return { success: false, error: error.message };

    revalidatePath("/");
    revalidatePath("/directory");
    return { success: true, data: undefined };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Unexpected error" };
  }
}

export async function updatePersonnel(id: string, input: unknown): Promise<ActionResult> {
  if (!id) return { success: false, error: "Missing personnel id" };

  const parsed = personnelSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  try {
    const supabase = createServiceRoleClient();
    const { error } = await supabase
      .from("personnel")
      .update(toPersonnelRow(parsed.data))
      .eq("id", id);

    if (error) return { success: false, error: error.message };

    revalidatePath("/");
    revalidatePath("/directory");
    revalidatePath(`/personnel/${id}`);
    return { success: true, data: undefined };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Unexpected error" };
  }
}

export async function deletePersonnel(id: string): Promise<ActionResult> {
  if (!id) return { success: false, error: "Missing personnel id" };

  try {
    const supabase = createServiceRoleClient();
    const { error } = await supabase.from("personnel").delete().eq("id", id);

    if (error) return { success: false, error: error.message };

    revalidatePath("/");
    revalidatePath("/directory");
    revalidatePath(`/personnel/${id}`);
    return { success: true, data: undefined };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Unexpected error" };
  }
}
