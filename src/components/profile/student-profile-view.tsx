"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StudentFormDialog } from "@/components/dashboard/student-form-dialog";
import { DeleteAlertDialog } from "@/components/dashboard/delete-alert-dialog";
import { deleteStudent } from "@/lib/actions/students";
import { StudentHeroCard } from "@/components/profile/student-hero-card";
import { StudentMetricCards } from "@/components/profile/student-metric-cards";
import { AcademicsTab } from "@/components/profile/academics-tab";
import { AttendanceTab } from "@/components/profile/attendance-tab";
import { FinancialsTab } from "@/components/profile/financials-tab";
import { ConductTab } from "@/components/profile/conduct-tab";
import { StudentScheduleCard } from "@/components/profile/student-schedule-card";
import { StudentLeaveRequestsCard } from "@/components/profile/student-leave-requests-card";
import type { StudentAcademicProfile } from "@/lib/actions/grades";
import type { StudentAttendanceProfile } from "@/lib/actions/attendance";
import type { StudentScheduleResult, StudentLeaveRequestsResult } from "@/lib/actions/student-schedule";
import type {
  DisciplineRecordWithReporter,
  Student,
  StudentFinanceSummary,
} from "@/lib/supabase/types";

export function StudentProfileView({
  student,
  academicProfile,
  attendanceProfile,
  disciplineRecords,
  financeSummary,
  schedule,
  leaveRequests,
}: {
  student: Student;
  academicProfile: StudentAcademicProfile;
  attendanceProfile: StudentAttendanceProfile;
  disciplineRecords: DisciplineRecordWithReporter[];
  financeSummary: StudentFinanceSummary;
  schedule: StudentScheduleResult;
  leaveRequests: StudentLeaveRequestsResult;
}) {
  const router = useRouter();
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const rollNumber = `STU-${student.id.slice(0, 8).toUpperCase()}`;

  return (
    <div className="light-scope min-h-full w-full bg-slate-100/80 p-4 sm:p-8">
      <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <StudentHeroCard
              student={student}
              rollNumber={rollNumber}
              onEdit={() => setEditOpen(true)}
              onDelete={() => setDeleteOpen(true)}
            />
          </div>
          <div className="lg:col-span-8">
            <StudentMetricCards
              currentGpa={academicProfile.currentGpa}
              gpaTrend={academicProfile.gpaTrend}
              attendancePercentage={attendanceProfile.summary.present_percentage}
              pendingFees={financeSummary.total_outstanding}
              incidentCount={disciplineRecords.length}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <Tabs defaultValue="academics">
              <TabsList className="bg-white ring-1 ring-slate-100">
                <TabsTrigger value="academics">Academics</TabsTrigger>
                <TabsTrigger value="attendance">Attendance</TabsTrigger>
                <TabsTrigger value="financials">Financials</TabsTrigger>
                <TabsTrigger value="conduct">Conduct</TabsTrigger>
              </TabsList>

              <TabsContent value="academics" className="mt-4">
                <AcademicsTab
                  gpaProgression={academicProfile.gpaProgression}
                  examResults={academicProfile.examResults}
                />
              </TabsContent>

              <TabsContent value="attendance" className="mt-4">
                <AttendanceTab
                  summary={attendanceProfile.summary}
                  monthlyLog={attendanceProfile.monthlyLog}
                  monthLabel={attendanceProfile.monthLabel}
                />
              </TabsContent>

              <TabsContent value="financials" className="mt-4">
                <FinancialsTab financeSummary={financeSummary} />
              </TabsContent>

              <TabsContent value="conduct" className="mt-4">
                <ConductTab records={disciplineRecords} />
              </TabsContent>
            </Tabs>
          </div>

          <div className="flex flex-col gap-6 lg:col-span-4">
            <StudentScheduleCard items={schedule.items} />
            <StudentLeaveRequestsCard requests={leaveRequests.items} />
          </div>
        </div>
      </div>

      <StudentFormDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        student={student}
        onSaved={() => {
          toast.success("Student updated");
          router.refresh();
        }}
      />

      <DeleteAlertDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        entityLabel={student.name}
        onConfirm={() => deleteStudent(student.id)}
        onDeleted={() => {
          toast.success("Student deleted");
          router.push("/directory");
        }}
      />
    </div>
  );
}
