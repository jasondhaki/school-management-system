"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { OverviewTab } from "@/components/dashboard/overview-tab";
import { StudentsTab } from "@/components/dashboard/students-tab";
import { PersonnelTab } from "@/components/dashboard/personnel-tab";
import { ParentsTab } from "@/components/dashboard/parents-tab";

export default function Home() {
  return (
    <div className="light-scope min-h-full w-full bg-slate-50 p-4 sm:p-8">
      <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-6">
        <header>
          <h1 className="font-heading text-2xl font-semibold tracking-tight text-slate-800">
            Dashboard
          </h1>
          <p className="text-sm text-slate-500">
            A modular control center for students, staff, and finances across the school
          </p>
        </header>

        <Tabs defaultValue="overview">
          <TabsList className="w-full justify-start gap-1 bg-white p-1 ring-1 ring-slate-100 sm:w-fit">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="students">Students</TabsTrigger>
            <TabsTrigger value="personnel">Personnel</TabsTrigger>
            <TabsTrigger value="parents">Parents</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="mt-6">
            <OverviewTab />
          </TabsContent>

          <TabsContent value="students" className="mt-6">
            <StudentsTab />
          </TabsContent>

          <TabsContent value="personnel" className="mt-6">
            <PersonnelTab />
          </TabsContent>

          <TabsContent value="parents" className="mt-6">
            <ParentsTab />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
