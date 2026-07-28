"use server";

import { revalidatePath } from "next/cache";
import { createServiceRoleClient } from "@/lib/supabase/server";
import type { MessageWithNames } from "@/lib/supabase/types";
import { messageSchema, isValidUuid } from "@/lib/validation";
import type { ActionResult } from "@/lib/actions/types";

type MessageRow = {
  id: string;
  sender_id: string;
  receiver_id: string;
  message_body: string;
  is_read: boolean;
  sent_at: string;
  sender: { name: string } | null;
  receiver: { name: string } | null;
};

export async function listMessages(): Promise<MessageWithNames[]> {
  const supabase = createServiceRoleClient();
  const { data, error } = await supabase
    .from("messages")
    .select(
      "id, sender_id, receiver_id, message_body, is_read, sent_at, sender:personnel!messages_sender_id_fkey(name), receiver:personnel!messages_receiver_id_fkey(name)"
    )
    .order("sent_at", { ascending: true });

  if (error) throw new Error(error.message);

  return ((data ?? []) as unknown as MessageRow[]).map((row) => ({
    id: row.id,
    sender_id: row.sender_id,
    receiver_id: row.receiver_id,
    message_body: row.message_body,
    is_read: row.is_read,
    sent_at: row.sent_at,
    sender_name: row.sender?.name ?? "Unknown",
    receiver_name: row.receiver?.name ?? "Unknown",
  }));
}

export async function sendMessage(input: unknown): Promise<ActionResult> {
  const parsed = messageSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  try {
    const supabase = createServiceRoleClient();
    const { error } = await supabase.from("messages").insert({
      sender_id: parsed.data.sender_id,
      receiver_id: parsed.data.receiver_id,
      message_body: parsed.data.message_body,
    });

    if (error) return { success: false, error: error.message };

    revalidatePath("/messages");
    return { success: true, data: undefined };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Unexpected error" };
  }
}

export async function markThreadRead(currentUserId: string, contactId: string): Promise<ActionResult> {
  if (!isValidUuid(currentUserId) || !isValidUuid(contactId)) {
    return { success: false, error: "Invalid participant id" };
  }

  try {
    const supabase = createServiceRoleClient();
    const { error } = await supabase
      .from("messages")
      .update({ is_read: true })
      .eq("receiver_id", currentUserId)
      .eq("sender_id", contactId)
      .eq("is_read", false);

    if (error) return { success: false, error: error.message };

    revalidatePath("/messages");
    return { success: true, data: undefined };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Unexpected error" };
  }
}
