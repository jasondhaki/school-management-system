import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { ACCENT_STYLES, type Accent } from "@/components/edudash/theme";
import type { AttendanceBreakdown } from "@/lib/actions/dashboard";

const ROWS: { key: keyof AttendanceBreakdown; label: string; accent: Accent }[] = [
  { key: "present", label: "Present", accent: "teal" },
  { key: "absent", label: "Absent", accent: "orange" },
  { key: "late", label: "Late", accent: "blue" },
  { key: "halfDay", label: "Half Day", accent: "purple" },
];

export function AttendanceCard({ attendance }: { attendance: AttendanceBreakdown }) {
  return (
    <Card className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm ring-0">
      <CardHeader className="px-0 pt-0">
        <CardTitle>Student Attendance</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4 px-0 pb-0">
        {ROWS.map((row) => (
          <div key={row.key} className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-600">{row.label}</span>
              <span className="font-medium text-slate-800">{attendance[row.key]}%</span>
            </div>
            <Progress
              value={attendance[row.key]}
              className="h-2 bg-slate-100"
              indicatorClassName={ACCENT_STYLES[row.accent].line}
            />
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
