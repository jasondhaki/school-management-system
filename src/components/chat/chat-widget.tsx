"use client";

import * as React from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { Bot, Loader2, Send, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/ui/empty-state";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

type ChatWidgetContextValue = {
  open: (open?: boolean) => void;
};

const ChatWidgetContext = React.createContext<ChatWidgetContextValue | null>(null);

export function useChatWidget() {
  const context = React.useContext(ChatWidgetContext);
  if (!context) {
    throw new Error("useChatWidget must be used within a ChatWidgetProvider");
  }
  return context;
}

export function ChatWidgetProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = React.useState(false);

  const contextValue = React.useMemo<ChatWidgetContextValue>(
    () => ({ open: (value = true) => setIsOpen(value) }),
    []
  );

  return (
    <ChatWidgetContext.Provider value={contextValue}>
      {children}
      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetContent className="flex w-full flex-col gap-0 p-0 sm:max-w-md">
          <SheetHeader className="border-b border-foreground/10">
            <SheetTitle className="flex items-center gap-2">
              <Sparkles className="size-4" />
              AI Copilot
            </SheetTitle>
            <SheetDescription>
              Ask about students, attendance, finance, admissions, and more.
            </SheetDescription>
          </SheetHeader>
          <ChatPanel />
        </SheetContent>
      </Sheet>
    </ChatWidgetContext.Provider>
  );
}

type ToolQueryInput = {
  table?: string;
};

type ToolQueryOutput = {
  table?: string;
  rowCount?: number;
  rows?: unknown[];
  error?: string;
};

function ChatPanel() {
  const [input, setInput] = React.useState("");
  const { messages, sendMessage, status, error } = useChat({
    transport: new DefaultChatTransport({ api: "/api/chat" }),
  });

  const isLoading = status === "submitted" || status === "streaming";
  const scrollRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [messages, isLoading]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const text = input.trim();
    if (!text || isLoading) return;
    sendMessage({ text });
    setInput("");
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto p-4">
        {messages.length === 0 ? (
          <EmptyState
            icon={Bot}
            title="Ask your AI Copilot"
            description='Try "How many students are in Grade 10?" or "Show pending invoices."'
          />
        ) : (
          messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[85%] space-y-1.5 rounded-lg px-3 py-2 text-sm ${
                  message.role === "user"
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-foreground"
                }`}
              >
                {message.parts.map((part, i) => {
                  if (part.type === "text") {
                    return (
                      <p key={i} className="whitespace-pre-wrap">
                        {part.text}
                      </p>
                    );
                  }

                  if (part.type === "tool-querySchoolData") {
                    switch (part.state) {
                      case "input-streaming":
                      case "input-available": {
                        const input = part.input as ToolQueryInput | undefined;
                        return (
                          <div
                            key={i}
                            className="flex items-center gap-1.5 text-xs text-muted-foreground"
                          >
                            <Loader2 className="size-3 animate-spin" />
                            Looking up {input?.table ?? "school data"}…
                          </div>
                        );
                      }
                      case "output-available": {
                        const output = part.output as ToolQueryOutput;
                        if (output?.error) {
                          return (
                            <div
                              key={i}
                              className="rounded border border-destructive/30 bg-destructive/5 px-2 py-1.5 text-xs text-destructive"
                            >
                              {output.error}
                            </div>
                          );
                        }
                        return (
                          <details
                            key={i}
                            className="rounded border border-foreground/10 bg-background/50 px-2 py-1.5 text-xs"
                          >
                            <summary className="cursor-pointer font-medium text-foreground">
                              Queried {output?.table} — {output?.rowCount ?? 0} row
                              {output?.rowCount === 1 ? "" : "s"}
                            </summary>
                            {Array.isArray(output?.rows) && output.rows.length > 0 && (
                              <pre className="mt-1.5 max-h-40 overflow-auto whitespace-pre-wrap text-muted-foreground">
                                {JSON.stringify(output.rows, null, 2)}
                              </pre>
                            )}
                          </details>
                        );
                      }
                      case "output-error":
                        return (
                          <div
                            key={i}
                            className="rounded border border-destructive/30 bg-destructive/5 px-2 py-1.5 text-xs text-destructive"
                          >
                            {part.errorText}
                          </div>
                        );
                      default:
                        return null;
                    }
                  }

                  return null;
                })}
              </div>
            </div>
          ))
        )}
        {isLoading && (
          <div className="flex justify-start">
            <div className="flex items-center gap-2 rounded-lg bg-muted px-3 py-2 text-sm text-muted-foreground">
              <Loader2 className="size-3.5 animate-spin" />
              Thinking…
            </div>
          </div>
        )}
        {!isLoading && error && (
          <div className="flex justify-start">
            <div className="max-w-[85%] rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">
              Something went wrong: {error.message || "the AI Copilot couldn't respond."}
            </div>
          </div>
        )}
        {!isLoading &&
          !error &&
          messages.length > 0 &&
          messages[messages.length - 1].role === "assistant" &&
          !messages[messages.length - 1].parts.some((part) => part.type === "text") && (
            <div className="flex justify-start">
              <div className="max-w-[85%] rounded-lg bg-muted px-3 py-2 text-sm text-muted-foreground">
                I looked but couldn&apos;t put together an answer from that data. Try rephrasing
                your question.
              </div>
            </div>
          )}
      </div>

      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-2 border-t border-foreground/10 p-3"
      >
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about students, invoices, attendance…"
          disabled={isLoading}
        />
        <Button type="submit" size="icon" disabled={isLoading || !input.trim()} aria-label="Send">
          <Send className="size-4" />
        </Button>
      </form>
    </div>
  );
}
