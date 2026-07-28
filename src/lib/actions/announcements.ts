"use server";

import { revalidatePath } from "next/cache";
import { createServiceRoleClient } from "@/lib/supabase/server";
import type { AnnouncementWithAuthor, TargetAudience } from "@/lib/supabase/types";
import { announcementSchema, blankToNull } from "@/lib/validation";
import type { ActionResult } from "@/lib/actions/types";

type AnnouncementRow = {
  id: string;
  title: string;
  content: string;
  target_audience: TargetAudience;
  posted_by: string | null;
  created_at: string;
  personnel: { name: string } | null;
};

function toAnnouncementWithAuthor(row: AnnouncementRow): AnnouncementWithAuthor {
  return {
    id: row.id,
    title: row.title,
    content: row.content,
    target_audience: row.target_audience,
    posted_by: row.posted_by,
    created_at: row.created_at,
    author_name: row.personnel?.name ?? null,
  };
}

export async function listAnnouncements(): Promise<AnnouncementWithAuthor[]> {
  const supabase = createServiceRoleClient();
  const { data, error } = await supabase
    .from("announcements")
    .select("id, title, content, target_audience, posted_by, created_at, personnel(name)")
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);
  return ((data ?? []) as unknown as AnnouncementRow[]).map(toAnnouncementWithAuthor);
}

export async function listRecentAnnouncements(limit = 3): Promise<AnnouncementWithAuthor[]> {
  const supabase = createServiceRoleClient();
  const { data, error } = await supabase
    .from("announcements")
    .select("id, title, content, target_audience, posted_by, created_at, personnel(name)")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) throw new Error(error.message);
  return ((data ?? []) as unknown as AnnouncementRow[]).map(toAnnouncementWithAuthor);
}

export async function getTeacherAnnouncements(limit = 5): Promise<AnnouncementWithAuthor[]> {
  const supabase = createServiceRoleClient();
  const { data, error } = await supabase
    .from("announcements")
    .select("id, title, content, target_audience, posted_by, created_at, personnel(name)")
    .in("target_audience", ["all", "teachers"])
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) throw new Error(error.message);
  return ((data ?? []) as unknown as AnnouncementRow[]).map(toAnnouncementWithAuthor);
}

export async function getParentFacingAnnouncements(limit = 3): Promise<AnnouncementWithAuthor[]> {
  const supabase = createServiceRoleClient();
  const { data, error } = await supabase
    .from("announcements")
    .select("id, title, content, target_audience, posted_by, created_at, personnel(name)")
    .in("target_audience", ["all", "parents"])
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) throw new Error(error.message);
  return ((data ?? []) as unknown as AnnouncementRow[]).map(toAnnouncementWithAuthor);
}

export async function createAnnouncement(input: unknown): Promise<ActionResult> {
  const parsed = announcementSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  try {
    const supabase = createServiceRoleClient();
    const { error } = await supabase.from("announcements").insert({
      title: parsed.data.title,
      content: parsed.data.content,
      target_audience: parsed.data.target_audience,
      posted_by: blankToNull(parsed.data.posted_by),
    });

    if (error) return { success: false, error: error.message };

    revalidatePath("/announcements");
    revalidatePath("/");
    return { success: true, data: undefined };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Unexpected error" };
  }
}
