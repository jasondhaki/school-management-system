import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { LeaveRequestStatus, StudentLeaveRequest } from "@/lib/actions/student-schedule";

const STATUS_VARIANT: Record<LeaveRequestStatus, "warning" | "success" | "destructive"> = {
  pending: "warning",
  approved: "success",
  rejected: "destructive",
};

export function StudentLeaveRequestsCard({ requests }: { requests: StudentLeaveRequest[] }) {
  return (
    <Card className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm ring-0">
      <CardHeader className="px-0 pt-0">
        <CardTitle>Leave Requests</CardTitle>
      </CardHeader>

      {requests.length === 0 ? (
        <p className="py-4 text-center text-sm text-slate-500">No leave requests on file.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {requests.map((request) => (
            <li
              key={request.id}
              className="flex items-center justify-between gap-2 rounded-xl bg-slate-50/70 px-3 py-2.5"
            >
              <div className="flex flex-col gap-0.5">
                <span className="text-sm font-medium text-slate-800">{request.type}</span>
                <span className="text-xs text-slate-500">{request.dateRange}</span>
              </div>
              <Badge variant={STATUS_VARIANT[request.status]} className="capitalize">
                {request.status}
              </Badge>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
