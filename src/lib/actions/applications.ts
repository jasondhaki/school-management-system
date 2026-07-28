"use server";

import { revalidatePath } from "next/cache";
import { createServiceRoleClient } from "@/lib/supabase/server";
import type { Application } from "@/lib/supabase/types";
import { applicationSchema, isValidUuid } from "@/lib/validation";
import type { ActionResult } from "@/lib/actions/types";

export async function listApplications(): Promise<Application[]> {
  const supabase = createServiceRoleClient();
  const { data, error } = await supabase
    .from("applications")
    .select("*")
    .order("submission_date", { ascending: false });

  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function createApplication(input: unknown): Promise<ActionResult> {
  const parsed = applicationSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  try {
    const supabase = createServiceRoleClient();
    const { error } = await supabase.from("applications").insert(parsed.data);

    if (error) return { success: false, error: error.message };

    revalidatePath("/admissions");
    return { success: true, data: undefined };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Unexpected error" };
  }
}

export async function approveApplication(id: string): Promise<ActionResult> {
  if (!isValidUuid(id)) return { success: false, error: "Invalid application id" };

  try {
    const supabase = createServiceRoleClient();

    const { data: application, error: fetchError } = await supabase
      .from("applications")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (fetchError) return { success: false, error: fetchError.message };
    if (!application) return { success: false, error: "Application not found" };
    if (application.status !== "pending") {
      return { success: false, error: `Application is already ${application.status}` };
    }

    const { error: insertError } = await supabase.from("students").insert({
      name: application.student_name,
      grade: application.grade_applied_for,
      parent_contact: application.parent_email,
    });

    if (insertError) {
      return {
        success: false,
        error: `Could not create student record: ${insertError.message}`,
      };
    }

    const { error: updateError } = await supabase
      .from("applications")
      .update({ status: "approved" })
      .eq("id", id);

    if (updateError) {
      return {
        success: false,
        error: `Student record was created, but the application status failed to update: ${updateError.message}`,
      };
    }

    revalidatePath("/");
    revalidatePath("/admissions");
    return { success: true, data: undefined };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Unexpected error" };
  }
}

export async function rejectApplication(id: string): Promise<ActionResult> {
  if (!isValidUuid(id)) return { success: false, error: "Invalid application id" };

  try {
    const supabase = createServiceRoleClient();

    const { data: application, error: fetchError } = await supabase
      .from("applications")
      .select("status")
      .eq("id", id)
      .maybeSingle();

    if (fetchError) return { success: false, error: fetchError.message };
    if (!application) return { success: false, error: "Application not found" };
    if (application.status !== "pending") {
      return { success: false, error: `Application is already ${application.status}` };
    }

    const { error } = await supabase
      .from("applications")
      .update({ status: "rejected" })
      .eq("id", id);

    if (error) return { success: false, error: error.message };

    revalidatePath("/admissions");
    return { success: true, data: undefined };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Unexpected error" };
  }
}
