import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { initials } from "@/lib/format";
import type { LeaveRequest } from "@/lib/actions/dashboard";

const STATUS_VARIANT = {
  pending: "warning",
  approved: "success",
  rejected: "destructive",
} as const;

export function LeaveRequests({ requests }: { requests: LeaveRequest[] }) {
  return (
    <Card className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm ring-0">
      <CardHeader className="px-0 pt-0">
        <CardTitle>Leave Requests</CardTitle>
      </CardHeader>
      <ul className="flex flex-col gap-4">
        {requests.map((request) => (
          <li key={request.id} className="flex items-center gap-3">
            <Avatar size="sm">
              <AvatarFallback>{initials(request.name)}</AvatarFallback>
            </Avatar>
            <div className="flex flex-1 flex-col gap-0.5">
              <span className="text-sm font-medium text-slate-800">{request.name}</span>
              <span className="text-xs text-slate-500">
                {request.role} &middot; {request.type} &middot; {request.dateRange}
              </span>
            </div>
            <Badge variant={STATUS_VARIANT[request.status]} className="capitalize">
              {request.status}
            </Badge>
          </li>
        ))}
      </ul>
    </Card>
  );
}
