"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { GraduationCap, Search, Users } from "lucide-react";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Button } from "@/components/ui/button";
import type { Personnel, Student } from "@/lib/supabase/types";

type CommandPaletteContextValue = {
  open: (open?: boolean) => void;
};

const CommandPaletteContext = React.createContext<CommandPaletteContextValue | null>(null);

export function useCommandPalette() {
  const context = React.useContext(CommandPaletteContext);
  if (!context) {
    throw new Error("useCommandPalette must be used within a CommandPaletteProvider");
  }
  return context;
}

export function CommandPaletteProvider({
  students,
  personnel,
  children,
}: {
  students: Student[];
  personnel: Personnel[];
  children: React.ReactNode;
}) {
  const [isOpen, setIsOpen] = React.useState(false);
  const router = useRouter();

  React.useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        setIsOpen((prev) => !prev);
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  const navigateTo = React.useCallback(
    (path: string) => {
      setIsOpen(false);
      router.push(path);
    },
    [router]
  );

  const contextValue = React.useMemo<CommandPaletteContextValue>(
    () => ({ open: (value = true) => setIsOpen(value) }),
    []
  );

  return (
    <CommandPaletteContext.Provider value={contextValue}>
      {children}
      <CommandDialog
        open={isOpen}
        onOpenChange={setIsOpen}
        title="Search directory"
        description="Search for a student or staff member by name"
      >
        <CommandInput placeholder="Search students or staff by name..." />
        <CommandList>
          <CommandEmpty>No matches found.</CommandEmpty>
          <CommandGroup heading="Students">
            {students.map((student) => (
              <CommandItem
                key={student.id}
                value={`student ${student.name} ${student.grade}`}
                onSelect={() => navigateTo(`/students/${student.id}`)}
              >
                <GraduationCap />
                <span className="flex-1 truncate">{student.name}</span>
                <span className="text-xs text-muted-foreground">
                  Grade {student.grade}
                </span>
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandGroup heading="Personnel">
            {personnel.map((person) => (
              <CommandItem
                key={person.id}
                value={`personnel ${person.name} ${person.role} ${person.department}`}
                onSelect={() => navigateTo(`/personnel/${person.id}`)}
              >
                <Users />
                <span className="flex-1 truncate">{person.name}</span>
                <span className="text-xs text-muted-foreground">{person.role}</span>
              </CommandItem>
            ))}
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </CommandPaletteContext.Provider>
  );
}

export function CommandPaletteTrigger() {
  const commandPalette = useCommandPalette();

  return (
    <Button
      variant="outline"
      size="sm"
      className="w-full max-w-xs justify-start gap-2 text-muted-foreground sm:w-56"
      onClick={() => commandPalette.open()}
    >
      <Search className="size-4" />
      <span className="flex-1 text-left">Search…</span>
      <kbd className="pointer-events-none hidden select-none items-center gap-0.5 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground sm:inline-flex">
        ⌘K
      </kbd>
    </Button>
  );
}
