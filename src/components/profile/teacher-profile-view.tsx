"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PersonnelFormDialog } from "@/components/dashboard/personnel-form-dialog";
import { DeleteAlertDialog } from "@/components/dashboard/delete-alert-dialog";
import { deletePersonnel } from "@/lib/actions/personnel";
import { TeacherHeroCard } from "@/components/profile/teacher-hero-card";
import { TeacherMetricCards } from "@/components/profile/teacher-metric-cards";
import { TeacherClassesTab } from "@/components/profile/teacher-classes-tab";
import { TeacherWorkloadTab } from "@/components/profile/teacher-workload-tab";
import { TeacherLeaveTab } from "@/components/profile/teacher-leave-tab";
import { TeacherDocumentsTab } from "@/components/profile/teacher-documents-tab";
import { TeacherScheduleCard } from "@/components/profile/teacher-schedule-card";
import { TeacherAnnouncementsCard } from "@/components/profile/teacher-announcements-card";
import type {
  TeacherClassesResult,
  TeacherDocuments,
  TeacherLeaveRequestsResult,
  TeacherOverview,
  TeacherScheduleResult,
  TeacherWorkloadResult,
} from "@/lib/actions/teachers";
import type { AnnouncementWithAuthor, Personnel, Student } from "@/lib/supabase/types";

export function TeacherProfileView({
  teacher,
  classes,
  overview,
  workload,
  schedule,
  leaveRequests,
  documents,
  announcements,
  students,
}: {
  teacher: Personnel;
  classes: TeacherClassesResult;
  overview: TeacherOverview;
  workload: TeacherWorkloadResult;
  schedule: TeacherScheduleResult;
  leaveRequests: TeacherLeaveRequestsResult;
  documents: TeacherDocuments;
  announcements: AnnouncementWithAuthor[];
  students: Student[];
}) {
  const router = useRouter();
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  return (
    <div className="light-scope min-h-full w-full bg-slate-100/80 p-4 sm:p-8">
      <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <TeacherHeroCard
              teacher={teacher}
              classes={classes.items}
              onEdit={() => setEditOpen(true)}
              onDelete={() => setDeleteOpen(true)}
            />
          </div>
          <div className="lg:col-span-8">
            <TeacherMetricCards overview={overview} />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <Tabs defaultValue="classes">
              <TabsList className="bg-white ring-1 ring-slate-100">
                <TabsTrigger value="classes">Classes &amp; Grading</TabsTrigger>
                <TabsTrigger value="workload">Workload Analytics</TabsTrigger>
                <TabsTrigger value="leave">Leave Requests</TabsTrigger>
                <TabsTrigger value="documents">Documents</TabsTrigger>
              </TabsList>

              <TabsContent value="classes" className="mt-4">
                <TeacherClassesTab classes={classes.items} isSample={classes.isSample} students={students} />
              </TabsContent>

              <TabsContent value="workload" className="mt-4">
                <TeacherWorkloadTab items={workload.items} />
              </TabsContent>

              <TabsContent value="leave" className="mt-4">
                <TeacherLeaveTab requests={leaveRequests.items} />
              </TabsContent>

              <TabsContent value="documents" className="mt-4">
                <TeacherDocumentsTab documents={documents} />
              </TabsContent>
            </Tabs>
          </div>

          <div className="flex flex-col gap-6 lg:col-span-4">
            <TeacherScheduleCard items={schedule.items} />
            <TeacherAnnouncementsCard announcements={announcements} />
          </div>
        </div>
      </div>

      <PersonnelFormDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        person={teacher}
        onSaved={() => {
          toast.success("Teacher updated");
          router.refresh();
        }}
      />

      <DeleteAlertDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        entityLabel={teacher.name}
        onConfirm={() => deletePersonnel(teacher.id)}
        onDeleted={() => {
          toast.success("Teacher deleted");
          router.push("/directory");
        }}
      />
    </div>
  );
}
