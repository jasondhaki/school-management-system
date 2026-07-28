"use client";

import Link from "next/link";
import { GraduationCap, Megaphone, Users, UsersRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StudentsTable } from "@/components/dashboard/students-table";
import { PersonnelTable } from "@/components/dashboard/personnel-table";
import { PersonnelTab } from "@/components/dashboard/PersonnelTab";
import { StudentsTab } from "@/components/dashboard/StudentsTab";
import { TeachersTab } from "@/components/dashboard/TeachersTab";
import { formatDateTime } from "@/lib/format";
import type { AnnouncementWithAuthor, Student, Personnel } from "@/lib/supabase/types";
import type { PersonnelOverview } from "@/lib/actions/personnel-overview";
import type { StudentsTabOverview } from "@/lib/actions/students-analytics";
import type { TeachersTabData } from "@/lib/actions/teachers-tab";

export function DirectoryShell({
  students,
  personnel,
  recentAnnouncements,
  personnelOverview,
  studentsTabOverview,
  teachersTabData,
}: {
  students: Student[];
  personnel: Personnel[];
  recentAnnouncements: AnnouncementWithAuthor[];
  personnelOverview: PersonnelOverview;
  studentsTabOverview: StudentsTabOverview;
  teachersTabData: TeachersTabData;
}) {
  const total = students.length + personnel.length;

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 p-4 sm:p-8">
      <header>
        <h1 className="font-heading text-2xl font-semibold tracking-tight">
          School Directory
        </h1>
        <p className="text-sm text-muted-foreground">
          Manage student and personnel profiles
        </p>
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
          <TabsTrigger value="student-analytics">Student Analytics</TabsTrigger>
          <TabsTrigger value="personnel">Personnel</TabsTrigger>
          <TabsTrigger value="hr-analytics">HR Analytics</TabsTrigger>
          <TabsTrigger value="teacher-analytics">Teacher Analytics</TabsTrigger>
        </TabsList>
        <TabsContent value="students" className="mt-4">
          <StudentsTable students={students} />
        </TabsContent>
        <TabsContent value="student-analytics" className="mt-4">
          <StudentsTab overview={studentsTabOverview} />
        </TabsContent>
        <TabsContent value="personnel" className="mt-4">
          <PersonnelTable personnel={personnel} />
        </TabsContent>
        <TabsContent value="hr-analytics" className="mt-4">
          <PersonnelTab overview={personnelOverview} />
        </TabsContent>
        <TabsContent value="teacher-analytics" className="mt-4">
          <TeachersTab data={teachersTabData} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
