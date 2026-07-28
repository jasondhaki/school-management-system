import { ParentDashboardHeader } from "@/components/parents/parent-header";
import { ParentKpiRow } from "@/components/parents/parent-kpi-row";
import { ParentAcademicChart } from "@/components/parents/parent-academic-chart";
import { ParentActivityFeed } from "@/components/parents/parent-activity-feed";
import { ParentFinancialCard } from "@/components/parents/parent-financial-card";
import { ParentTeacherCard } from "@/components/parents/parent-teacher-card";
import { ParentEventsCard } from "@/components/parents/parent-events-card";
import type { AnnouncementWithAuthor, Student } from "@/lib/supabase/types";
import type { GpaProgressionPoint } from "@/lib/actions/grades";
import type { HomeroomTeacherInfo, WeeklyAttendanceSnapshot } from "@/lib/actions/parents";
import type { AcademicStanding, ActiveAlerts, ActivityEntry, FinancialStatus } from "@/lib/parent-insights";

export function ParentDashboardView({
  students,
  selectedStudent,
  weeklyAttendance,
  academicStanding,
  financialStatus,
  activeAlerts,
  gpaProgression,
  activityFeed,
  homeroomTeacher,
  upcomingEvents,
}: {
  students: Student[];
  selectedStudent: Student;
  weeklyAttendance: WeeklyAttendanceSnapshot;
  academicStanding: AcademicStanding;
  financialStatus: FinancialStatus;
  activeAlerts: ActiveAlerts;
  gpaProgression: GpaProgressionPoint[];
  activityFeed: ActivityEntry[];
  homeroomTeacher: HomeroomTeacherInfo;
  upcomingEvents: AnnouncementWithAuthor[];
}) {
  return (
    <div className="min-h-full w-full bg-slate-50 p-4 sm:p-8">
      <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-6">
        <ParentDashboardHeader students={students} selectedStudentId={selectedStudent.id} />

        <ParentKpiRow
          weeklyAttendance={weeklyAttendance}
          academicStanding={academicStanding}
          financialStatus={financialStatus}
          activeAlerts={activeAlerts}
        />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="flex flex-col gap-6 lg:col-span-8">
            <ParentAcademicChart gpaProgression={gpaProgression} />
            <ParentActivityFeed items={activityFeed} />
          </div>

          <div className="flex flex-col gap-6 lg:col-span-4">
            <ParentFinancialCard status={financialStatus} />
            <ParentTeacherCard teacher={homeroomTeacher} />
            <ParentEventsCard events={upcomingEvents} />
          </div>
        </div>
      </div>
    </div>
  );
}
