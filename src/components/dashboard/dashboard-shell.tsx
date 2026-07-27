"use client";

import Link from "next/link";
import {
  BarChart3,
  BookOpen,
  CalendarCheck,
  CalendarClock,
  ChevronDown,
  ClipboardList,
  DollarSign,
  GraduationCap,
  Megaphone,
  MessageSquare,
  ShieldAlert,
  Users,
  UsersRound,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ThemeToggle } from "@/components/theme-toggle";
import { StudentsTable } from "@/components/dashboard/students-table";
import { PersonnelTable } from "@/components/dashboard/personnel-table";
import { formatDateTime } from "@/lib/format";
import type { AnnouncementWithAuthor, Student, Personnel } from "@/lib/supabase/types";

export function DashboardShell({
  students,
  personnel,
  recentAnnouncements,
}: {
  students: Student[];
  personnel: Personnel[];
  recentAnnouncements: AnnouncementWithAuthor[];
}) {
  const total = students.length + personnel.length;

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 p-4 sm:p-8">
      <header className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-semibold tracking-tight">
            School Directory
          </h1>
          <p className="text-sm text-muted-foreground">
            Manage student and personnel profiles
          </p>
        </div>
        <div className="flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="outline" />}>
              Modules
              <ChevronDown className="size-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem render={<Link href="/academics/gradebook" />}>
                <BookOpen className="size-4" />
                Gradebook
              </DropdownMenuItem>
              <DropdownMenuItem render={<Link href="/attendance" />}>
                <CalendarCheck className="size-4" />
                Attendance
              </DropdownMenuItem>
              <DropdownMenuItem render={<Link href="/discipline" />}>
                <ShieldAlert className="size-4" />
                Discipline
              </DropdownMenuItem>
              <DropdownMenuItem render={<Link href="/schedule" />}>
                <CalendarClock className="size-4" />
                Schedule
              </DropdownMenuItem>
              <DropdownMenuItem render={<Link href="/announcements" />}>
                <Megaphone className="size-4" />
                Announcements
              </DropdownMenuItem>
              <DropdownMenuItem render={<Link href="/messages" />}>
                <MessageSquare className="size-4" />
                Messages
              </DropdownMenuItem>
              <DropdownMenuItem render={<Link href="/admissions" />}>
                <ClipboardList className="size-4" />
                Admissions
              </DropdownMenuItem>
              <DropdownMenuItem render={<Link href="/finance" />}>
                <DollarSign className="size-4" />
                Finance
              </DropdownMenuItem>
              <DropdownMenuItem render={<Link href="/analytics" />}>
                <BarChart3 className="size-4" />
                Analytics
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <ThemeToggle />
        </div>
      </header>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader>
            <CardDescription className="flex items-center gap-1.5">
              <GraduationCap className="size-4" /> Students
            </CardDescription>
            <CardTitle className="text-3xl">{students.length}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription className="flex items-center gap-1.5">
              <Users className="size-4" /> Personnel
            </CardDescription>
            <CardTitle className="text-3xl">{personnel.length}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription className="flex items-center gap-1.5">
              <UsersRound className="size-4" /> Total People
            </CardDescription>
            <CardTitle className="text-3xl">{total}</CardTitle>
          </CardHeader>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <CardDescription className="flex items-center gap-1.5">
            <Megaphone className="size-4" /> Recent Announcements
          </CardDescription>
          <Button variant="ghost" size="sm" nativeButton={false} render={<Link href="/announcements" />}>
            View all
          </Button>
        </CardHeader>
        <CardContent>
          {recentAnnouncements.length === 0 ? (
            <p className="text-sm text-muted-foreground">No announcements yet.</p>
          ) : (
            <ul className="flex flex-col gap-3">
              {recentAnnouncements.map((announcement) => (
                <li key={announcement.id} className="text-sm">
                  <p className="font-medium">{announcement.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {announcement.author_name ?? "Unknown"} &middot;{" "}
                    {formatDateTime(announcement.created_at)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <Tabs defaultValue="students">
        <TabsList>
          <TabsTrigger value="students">Students</TabsTrigger>
          <TabsTrigger value="personnel">Personnel</TabsTrigger>
        </TabsList>
        <TabsContent value="students" className="mt-4">
          <StudentsTable students={students} />
        </TabsContent>
        <TabsContent value="personnel" className="mt-4">
          <PersonnelTable personnel={personnel} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
