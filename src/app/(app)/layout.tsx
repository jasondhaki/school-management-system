import { listStudents } from "@/lib/actions/students";
import { listPersonnel } from "@/lib/actions/personnel";
import { AppSidebar } from "@/components/app-sidebar";
import { CommandPaletteProvider, CommandPaletteTrigger } from "@/components/command-palette";
import { ChatWidgetProvider } from "@/components/chat/chat-widget";
import { Separator } from "@/components/ui/separator";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";

export const dynamic = "force-dynamic";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [students, personnel] = await Promise.all([listStudents(), listPersonnel()]);

  return (
    <CommandPaletteProvider students={students} personnel={personnel}>
      <ChatWidgetProvider>
        <SidebarProvider>
          <AppSidebar />
          <SidebarInset>
            <header className="flex h-14 shrink-0 items-center gap-3 border-b px-4">
              <SidebarTrigger />
              <Separator orientation="vertical" className="h-4" />
              <CommandPaletteTrigger />
            </header>
            <div className="flex flex-1 flex-col">{children}</div>
          </SidebarInset>
        </SidebarProvider>
      </ChatWidgetProvider>
    </CommandPaletteProvider>
  );
}
