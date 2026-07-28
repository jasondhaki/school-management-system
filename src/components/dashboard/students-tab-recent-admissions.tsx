import { UserPlus } from "lucide-react";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { formatDate, initials } from "@/lib/format";
import type { RecentAdmission } from "@/lib/actions/students-analytics";

export function StudentsTabRecentAdmissions({ items }: { items: RecentAdmission[] }) {
  return (
    <Card className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm ring-0">
      <CardHeader className="px-0 pt-0">
        <CardTitle>Recent Admissions</CardTitle>
        <CardDescription>Newest students added to the roster</CardDescription>
      </CardHeader>

      {items.length === 0 ? (
        <EmptyState icon={UserPlus} title="No students enrolled yet" />
      ) : (
        <ul className="flex flex-col gap-3">
          {items.map((student) => (
            <li key={student.id} className="flex items-center gap-3 rounded-lg bg-slate-50/70 px-3 py-2.5">
              <Avatar size="sm">
                <AvatarFallback>{initials(student.name)}</AvatarFallback>
              </Avatar>
              <div className="flex flex-1 flex-col gap-0.5">
                <span className="text-sm font-medium text-slate-800">{student.name}</span>
                <span className="text-xs text-slate-400">
                  Enrolled {student.admissionDate ? formatDate(student.admissionDate) : "date unknown"}
                </span>
              </div>
              <Badge variant="secondary">{student.grade}</Badge>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
