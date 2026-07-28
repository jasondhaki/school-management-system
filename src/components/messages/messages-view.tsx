"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { sendMessage, markThreadRead } from "@/lib/actions/messages";
import { formatDateTime } from "@/lib/format";
import { initials } from "@/lib/format";
import type { MessageWithNames, Personnel } from "@/lib/supabase/types";

export function MessagesView({
  personnel,
  messages,
}: {
  personnel: Personnel[];
  messages: MessageWithNames[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [currentUserId, setCurrentUserId] = useState(personnel[0]?.id ?? "");
  const [selectedContactId, setSelectedContactId] = useState<string | null>(
    personnel.find((p) => p.id !== personnel[0]?.id)?.id ?? null
  );
  const [draft, setDraft] = useState("");

  const contacts = useMemo(
    () => personnel.filter((p) => p.id !== currentUserId),
    [personnel, currentUserId]
  );

  const unreadByContact = useMemo(() => {
    const map = new Map<string, number>();
    for (const message of messages) {
      if (message.receiver_id === currentUserId && !message.is_read) {
        map.set(message.sender_id, (map.get(message.sender_id) ?? 0) + 1);
      }
    }
    return map;
  }, [messages, currentUserId]);

  const thread = useMemo(() => {
    if (!selectedContactId) return [];
    return messages.filter(
      (m) =>
        (m.sender_id === currentUserId && m.receiver_id === selectedContactId) ||
        (m.sender_id === selectedContactId && m.receiver_id === currentUserId)
    );
  }, [messages, currentUserId, selectedContactId]);

  const selectedContact = contacts.find((c) => c.id === selectedContactId);

  function handleSwitchUser(userId: string | null) {
    if (!userId) return;
    setCurrentUserId(userId);
    const nextContacts = personnel.filter((p) => p.id !== userId);
    if (!nextContacts.some((c) => c.id === selectedContactId)) {
      setSelectedContactId(nextContacts[0]?.id ?? null);
    }
  }

  function handleSelectContact(contactId: string) {
    setSelectedContactId(contactId);
    if ((unreadByContact.get(contactId) ?? 0) > 0) {
      startTransition(async () => {
        const result = await markThreadRead(currentUserId, contactId);
        if (!result.success) {
          toast.error(result.error);
          return;
        }
        router.refresh();
      });
    }
  }

  function handleSend() {
    const body = draft.trim();
    if (!body || !selectedContactId) return;

    startTransition(async () => {
      const result = await sendMessage({
        sender_id: currentUserId,
        receiver_id: selectedContactId,
        message_body: body,
      });
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      setDraft("");
      router.refresh();
    });
  }

  return (
    <div className="flex h-[70vh] min-h-[420px] flex-col overflow-hidden rounded-xl ring-1 ring-foreground/10">
      <div className="flex items-center gap-2 border-b border-foreground/10 p-3">
        <span className="text-sm text-muted-foreground">Signed in as</span>
        <Select value={currentUserId} onValueChange={handleSwitchUser}>
          <SelectTrigger className="w-56">
            <SelectValue placeholder="Select staff member" />
          </SelectTrigger>
          <SelectContent>
            {personnel.map((person) => (
              <SelectItem key={person.id} value={person.id}>
                {person.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex min-h-0 flex-1">
        <div className="flex w-56 shrink-0 flex-col overflow-y-auto border-r border-foreground/10 sm:w-64">
          {contacts.length === 0 ? (
            <p className="p-3 text-sm text-muted-foreground">No other personnel.</p>
          ) : (
            contacts.map((contact) => {
              const unread = unreadByContact.get(contact.id) ?? 0;
              const active = contact.id === selectedContactId;
              return (
                <button
                  key={contact.id}
                  type="button"
                  onClick={() => handleSelectContact(contact.id)}
                  className={`flex items-center justify-between gap-2 border-b border-foreground/5 px-3 py-2.5 text-left text-sm transition-colors ${
                    active ? "bg-muted" : "hover:bg-muted/50"
                  }`}
                >
                  <span className="flex items-center gap-2 overflow-hidden">
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-medium text-primary">
                      {initials(contact.name)}
                    </span>
                    <span className="flex flex-col overflow-hidden">
                      <span className="truncate font-medium">{contact.name}</span>
                      <span className="truncate text-xs text-muted-foreground">
                        {contact.role}
                      </span>
                    </span>
                  </span>
                  {unread > 0 && <Badge>{unread}</Badge>}
                </button>
              );
            })
          )}
        </div>

        <div className="flex min-w-0 flex-1 flex-col">
          {selectedContact ? (
            <>
              <div className="border-b border-foreground/10 p-3">
                <p className="font-medium">{selectedContact.name}</p>
                <p className="text-xs text-muted-foreground">{selectedContact.role}</p>
              </div>

              <div className="flex-1 space-y-2 overflow-y-auto p-3">
                {thread.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    No messages yet. Say hello.
                  </p>
                ) : (
                  thread.map((message) => {
                    const fromCurrentUser = message.sender_id === currentUserId;
                    return (
                      <div
                        key={message.id}
                        className={`flex ${fromCurrentUser ? "justify-end" : "justify-start"}`}
                      >
                        <div
                          className={`max-w-[75%] rounded-lg px-3 py-2 text-sm ${
                            fromCurrentUser
                              ? "bg-primary text-primary-foreground"
                              : "bg-muted text-foreground"
                          }`}
                        >
                          <p className="whitespace-pre-wrap">{message.message_body}</p>
                          <p
                            className={`mt-1 text-[0.7rem] ${
                              fromCurrentUser
                                ? "text-primary-foreground/70"
                                : "text-muted-foreground"
                            }`}
                          >
                            {formatDateTime(message.sent_at)}
                          </p>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              <form
                className="flex items-center gap-2 border-t border-foreground/10 p-3"
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSend();
                }}
              >
                <Input
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Type a message..."
                  disabled={isPending}
                />
                <Button type="submit" disabled={isPending || !draft.trim()}>
                  <Send className="size-4" />
                  Send
                </Button>
              </form>
            </>
          ) : (
            <div className="flex flex-1 items-center justify-center text-sm text-muted-foreground">
              Select a person to start messaging.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
