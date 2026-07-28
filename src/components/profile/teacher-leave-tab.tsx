"use client";

import { useState } from "react";
import { toast } from "sonner";
import { CalendarPlus } from "lucide-react";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { TEACHER_LEAVE_STATUS_VARIANT } from "@/lib/status-badges";
import { TeacherLeaveFormDialog } from "@/components/profile/teacher-leave-form-dialog";
import type { TeacherLeaveRequest } from "@/lib/actions/teachers";

export function TeacherLeaveTab({ requests }: { requests: TeacherLeaveRequest[] }) {
  const [items, setItems] = useState(requests);
  const [formOpen, setFormOpen] = useState(false);

  return (
    <Card className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm ring-0">
      <CardHeader className="px-0 pt-0">
        <div className="flex items-center justify-between gap-3">
          <div>
            <CardTitle>Leave Requests</CardTitle>
            <CardDescription>Leave history and approval status</CardDescription>
          </div>
          <Button onClick={() => setFormOpen(true)}>
            <CalendarPlus className="size-4" />
            Apply for Leave
          </Button>
        </div>
      </CardHeader>

      {items.length === 0 ? (
        <EmptyState icon={CalendarPlus} title="No leave requests on file" />
      ) : (
        <ul className="flex flex-col gap-3">
          {items.map((request) => (
            <li
              key={request.id}
              className="flex items-center justify-between gap-3 rounded-xl bg-slate-50/70 px-4 py-3"
            >
              <div className="flex flex-col gap-0.5">
                <span className="text-sm font-medium text-slate-800">{request.leaveType}</span>
                <span className="text-xs text-slate-500">{request.dateRange}</span>
                {request.reason && (
                  <span className="text-xs text-slate-400">{request.reason}</span>
                )}
              </div>
              <Badge variant={TEACHER_LEAVE_STATUS_VARIANT[request.status]} className="capitalize">
                {request.status}
              </Badge>
            </li>
          ))}
        </ul>
      )}

      <TeacherLeaveFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        onSubmitted={(request) => {
          setItems((prev) => [request, ...prev]);
          toast.success("Leave request submitted");
        }}
      />
    </Card>
  );
}
