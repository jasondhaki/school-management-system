import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { listPersonnel } from "@/lib/actions/personnel";
import { listMessages } from "@/lib/actions/messages";
import { MessagesView } from "@/components/messages/messages-view";

export const dynamic = "force-dynamic";

export default async function MessagesPage() {
  const [personnel, messages] = await Promise.all([listPersonnel(), listMessages()]);

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 p-4 sm:p-8">
      <Button
        variant="ghost"
        size="sm"
        className="w-fit"
        nativeButton={false}
        render={<Link href="/" />}
      >
        <ArrowLeft className="size-4" />
        Back to Directory
      </Button>

      <header>
        <h1 className="font-heading text-2xl font-semibold tracking-tight">
          Staff Inbox
        </h1>
        <p className="text-sm text-muted-foreground">
          Direct messages between personnel
        </p>
      </header>

      <MessagesView personnel={personnel} messages={messages} />
    </div>
  );
}
