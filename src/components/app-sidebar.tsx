"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  BookOpen,
  CalendarCheck,
  CalendarClock,
  ClipboardList,
  DollarSign,
  LayoutDashboard,
  LogOut,
  Megaphone,
  MessageSquare,
  Search,
  ShieldAlert,
  Sparkles,
  Users,
  Users2,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar";
import { ThemeToggle } from "@/components/theme-toggle";
import { useCommandPalette } from "@/components/command-palette";
import { useChatWidget } from "@/components/chat/chat-widget";
import { logout } from "@/lib/actions/auth";

const navGroups = [
  {
    label: "Overview",
    items: [
      { title: "Dashboard", href: "/", icon: LayoutDashboard },
      { title: "Directory", href: "/directory", icon: Users },
    ],
  },
  {
    label: "Academics",
    items: [
      { title: "Gradebook", href: "/academics/gradebook", icon: BookOpen },
      { title: "Attendance", href: "/attendance", icon: CalendarCheck },
      { title: "Discipline", href: "/discipline", icon: ShieldAlert },
      { title: "Schedule", href: "/schedule", icon: CalendarClock },
    ],
  },
  {
    label: "Operations",
    items: [
      { title: "Admissions", href: "/admissions", icon: ClipboardList },
      { title: "Finance", href: "/finance", icon: DollarSign },
      { title: "Analytics", href: "/analytics", icon: BarChart3 },
    ],
  },
  {
    label: "Communication",
    items: [
      { title: "Announcements", href: "/announcements", icon: Megaphone },
      { title: "Messages", href: "/messages", icon: MessageSquare },
      { title: "Parent Portal", href: "/parents", icon: Users2 },
    ],
  },
];

export function AppSidebar() {
  const pathname = usePathname();
  const commandPalette = useCommandPalette();
  const chatWidget = useChatWidget();

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              tooltip="Search (⌘K)"
              onClick={() => commandPalette.open()}
            >
              <Search />
              <span>Search…</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton
              tooltip="AI Copilot"
              onClick={() => chatWidget.open()}
            >
              <Sparkles />
              <span>AI Copilot</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        {navGroups.map((group) => (
          <SidebarGroup key={group.label}>
            <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item) => (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      isActive={pathname === item.href}
                      tooltip={item.title}
                      render={<Link href={item.href} />}
                    >
                      <item.icon />
                      <span>{item.title}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>
      <SidebarFooter>
        <div className="flex items-center justify-between gap-2 px-2 py-1 group-data-[collapsible=icon]:flex-col">
          <span className="text-xs text-muted-foreground group-data-[collapsible=icon]:hidden">
            Theme
          </span>
          <ThemeToggle />
        </div>
        <SidebarMenu>
          <SidebarMenuItem>
            <form action={logout}>
              <SidebarMenuButton tooltip="Sign Out" type="submit">
                <LogOut />
                <span>Sign Out</span>
              </SidebarMenuButton>
            </form>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
