"use client";

import Link from "next/link";
import { BookOpen, ClipboardList, GraduationCap, Users, UsersRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ThemeToggle } from "@/components/theme-toggle";
import { StudentsTable } from "@/components/dashboard/students-table";
import { PersonnelTable } from "@/components/dashboard/personnel-table";
import type { Student, Personnel } from "@/lib/supabase/types";

export function DashboardShell({
  students,
  personnel,
}: {
  students: Student[];
  personnel: Personnel[];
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
          <Button
            variant="outline"
            nativeButton={false}
            render={<Link href="/academics/gradebook" />}
          >
            <BookOpen className="size-4" />
            Gradebook
          </Button>
          <Button
            variant="outline"
            nativeButton={false}
            render={<Link href="/admissions" />}
          >
            <ClipboardList className="size-4" />
            Admissions
          </Button>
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
