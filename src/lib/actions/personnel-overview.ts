"use server";

import { createServiceRoleClient } from "@/lib/supabase/server";
import type { Personnel } from "@/lib/supabase/types";
import type { Accent } from "@/components/edudash/theme";

export type DepartmentSlice = {
  department: string;
  count: number;
  accent: Accent;
};

export type OperationalAttendancePoint = {
  day: string;
  completed: number;
  scheduled: number;
  percentage: number;
};

export type LeaveRequestStatus = "pending" | "approved" | "denied";

export type HRLeaveRequest = {
  id: string;
  name: string;
  department: string;
  leaveType: string;
  dates: string;
  status: LeaveRequestStatus;
};

export type ShiftStatus = "on_duty" | "absent";

export type ShiftRosterEntry = {
  id: string;
  name: string;
  role: string;
  shiftTiming: string;
  status: ShiftStatus;
};

export type PersonnelOverview = {
  totalOperationalStaff: number;
  shiftCoveragePercentage: number;
  shiftCoverageLabel: string;
  pendingLeaveCount: number;
  departmentCount: number;
  departmentDistribution: DepartmentSlice[];
  attendanceTrend: OperationalAttendancePoint[];
  pendingLeaveRequests: HRLeaveRequest[];
  shiftRoster: ShiftRosterEntry[];
};

const DEPT_ACCENTS: Accent[] = ["teal", "orange", "purple", "green", "blue"];

const SHIFT_TIMINGS = [
  "7:00 AM – 3:00 PM",
  "8:00 AM – 4:00 PM",
  "9:00 AM – 5:00 PM",
  "3:00 PM – 11:00 PM",
];

const DAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const MOCK_COMPLETION_RATIOS = [0.9, 0.95, 0.85, 1, 0.8, 0.6, 0.5];
const MOCK_SCHEDULED_PER_DAY = 20;

const MOCK_DEPARTMENTS: DepartmentSlice[] = [
  { department: "Administration", count: 40, accent: "teal" },
  { department: "Security", count: 25, accent: "orange" },
  { department: "Maintenance", count: 20, accent: "purple" },
  { department: "IT", count: 15, accent: "green" },
];

const MOCK_LEAVE_REQUESTS: HRLeaveRequest[] = [
  { id: "mock-lv-1", name: "Marcus Webb", department: "Security", leaveType: "Sick Leave", dates: "Jul 29 – Jul 30", status: "pending" },
  { id: "mock-lv-2", name: "Elena Torres", department: "Administration", leaveType: "Personal Leave", dates: "Aug 1", status: "pending" },
  { id: "mock-lv-3", name: "Samuel Osei", department: "Maintenance", leaveType: "Casual Leave", dates: "Aug 4 – Aug 5", status: "pending" },
];

const MOCK_ROSTER: ShiftRosterEntry[] = [
  { id: "mock-rs-1", name: "Marcus Webb", role: "Security Guard", shiftTiming: "7:00 AM – 3:00 PM", status: "on_duty" },
  { id: "mock-rs-2", name: "Elena Torres", role: "Front Desk Admin", shiftTiming: "8:00 AM – 4:00 PM", status: "on_duty" },
  { id: "mock-rs-3", name: "Samuel Osei", role: "Maintenance Technician", shiftTiming: "9:00 AM – 5:00 PM", status: "absent" },
  { id: "mock-rs-4", name: "Priya Nair", role: "IT Support", shiftTiming: "8:00 AM – 4:00 PM", status: "on_duty" },
  { id: "mock-rs-5", name: "Daniel Reyes", role: "Transport Coordinator", shiftTiming: "6:00 AM – 2:00 PM", status: "on_duty" },
];

function isTeachingRole(role: string): boolean {
  return role.toLowerCase().includes("teach");
}

const MOCK_ATTENDANCE_TREND: OperationalAttendancePoint[] = DAY_LABELS.map((day, i) => {
  const completed = Math.round(MOCK_SCHEDULED_PER_DAY * MOCK_COMPLETION_RATIOS[i]!);
  return {
    day,
    completed,
    scheduled: MOCK_SCHEDULED_PER_DAY,
    percentage: Math.round((completed / MOCK_SCHEDULED_PER_DAY) * 100),
  };
});

export async function getPersonnelOverview(): Promise<PersonnelOverview> {
  const supabase = createServiceRoleClient();
  const { data, error } = await supabase.from("personnel").select("*");
  if (error) throw new Error(error.message);

  const operationalStaff = ((data ?? []) as Personnel[]).filter((p) => !isTeachingRole(p.role));
  const totalOperationalStaff = operationalStaff.length;

  const deptCounts = new Map<string, number>();
  for (const person of operationalStaff) {
    deptCounts.set(person.department, (deptCounts.get(person.department) ?? 0) + 1);
  }

  const departmentDistribution: DepartmentSlice[] =
    deptCounts.size > 0
      ? Array.from(deptCounts.entries()).map(([department, count], i) => ({
          department,
          count,
          accent: DEPT_ACCENTS[i % DEPT_ACCENTS.length]!,
        }))
      : MOCK_DEPARTMENTS;

  const departmentCount = deptCounts.size > 0 ? deptCounts.size : MOCK_DEPARTMENTS.length;

  const shiftRoster: ShiftRosterEntry[] =
    operationalStaff.length > 0
      ? operationalStaff.slice(0, 8).map((person, i) => ({
          id: person.id,
          name: person.name,
          role: person.role,
          shiftTiming: SHIFT_TIMINGS[i % SHIFT_TIMINGS.length]!,
          status: i % 5 === 4 ? "absent" : "on_duty",
        }))
      : MOCK_ROSTER;

  const onDutyCount = shiftRoster.filter((s) => s.status === "on_duty").length;
  const shiftCoveragePercentage = Math.round((onDutyCount / shiftRoster.length) * 100);

  const leaveTypes = ["Sick Leave", "Personal Leave", "Casual Leave"];
  const leaveDates = ["Jul 29 – Jul 30", "Aug 1", "Aug 4 – Aug 5"];
  const pendingLeaveRequests: HRLeaveRequest[] =
    operationalStaff.length > 0
      ? operationalStaff.slice(0, 3).map((person, i) => ({
          id: `${person.id}-leave`,
          name: person.name,
          department: person.department,
          leaveType: leaveTypes[i % leaveTypes.length]!,
          dates: leaveDates[i % leaveDates.length]!,
          status: "pending" as const,
        }))
      : MOCK_LEAVE_REQUESTS;

  return {
    totalOperationalStaff,
    shiftCoveragePercentage,
    shiftCoverageLabel: `${onDutyCount} of ${shiftRoster.length} scheduled`,
    pendingLeaveCount: pendingLeaveRequests.filter((r) => r.status === "pending").length,
    departmentCount,
    departmentDistribution,
    attendanceTrend: MOCK_ATTENDANCE_TREND,
    pendingLeaveRequests,
    shiftRoster,
  };
}
