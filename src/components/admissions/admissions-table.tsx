"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Check, Inbox, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/ui/empty-state";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { approveApplication, rejectApplication } from "@/lib/actions/applications";
import { formatDateTime } from "@/lib/format";
import { APPLICATION_STATUS_VARIANT } from "@/lib/status-badges";
import type { Application, ApplicationStatus } from "@/lib/supabase/types";

export function AdmissionsTable({ applications }: { applications: Application[] }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [approving, setApproving] = useState<Application | null>(null);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const counts = useMemo(() => {
    return applications.reduce(
      (acc, app) => {
        acc[app.status] += 1;
        return acc;
      },
      { pending: 0, approved: 0, rejected: 0 } as Record<ApplicationStatus, number>
    );
  }, [applications]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return applications;
    return applications.filter(
      (a) =>
        a.student_name.toLowerCase().includes(q) ||
        a.grade_applied_for.toLowerCase().includes(q) ||
        a.parent_email.toLowerCase().includes(q)
    );
  }, [applications, query]);

  function refresh() {
    router.refresh();
  }

  function handleReject(app: Application) {
    setProcessingId(app.id);
    startTransition(async () => {
      const result = await rejectApplication(app.id);
      setProcessingId(null);
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success(`Rejected ${app.student_name}'s application`);
      refresh();
    });
  }

  function handleApproveConfirm() {
    if (!approving) return;
    const app = approving;
    setProcessingId(app.id);
    startTransition(async () => {
      const result = await approveApplication(app.id);
      setProcessingId(null);
      setApproving(null);
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success(`Approved ${app.student_name} — added to Students`);
      refresh();
    });
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader>
            <CardDescription>Pending</CardDescription>
            <CardTitle className="text-3xl">{counts.pending}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Approved</CardDescription>
            <CardTitle className="text-3xl">{counts.approved}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Rejected</CardDescription>
            <CardTitle className="text-3xl">{counts.rejected}</CardTitle>
          </CardHeader>
        </Card>
      </div>

      <Input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search applications..."
        className="w-full sm:max-w-xs"
      />

      <div className="overflow-hidden rounded-xl ring-1 ring-foreground/10">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Student Name</TableHead>
              <TableHead>Grade Applied For</TableHead>
              <TableHead>Parent Email</TableHead>
              <TableHead>Submitted</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-40" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="h-auto p-0">
                  {applications.length === 0 ? (
                    <EmptyState
                      icon={Inbox}
                      title="No applications yet"
                      description="Applications submitted through the enrollment form will show up here."
                    />
                  ) : (
                    <EmptyState icon={Search} title="No applications match your search" />
                  )}
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((app) => {
                const rowPending = processingId === app.id && isPending;
                return (
                  <TableRow key={app.id}>
                    <TableCell className="font-medium">{app.student_name}</TableCell>
                    <TableCell>{app.grade_applied_for}</TableCell>
                    <TableCell className="text-muted-foreground">{app.parent_email}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {formatDateTime(app.submission_date)}
                    </TableCell>
                    <TableCell>
                      <Badge variant={APPLICATION_STATUS_VARIANT[app.status]} className="capitalize">
                        {app.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {app.status === "pending" && (
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            disabled={rowPending}
                            onClick={() => setApproving(app)}
                          >
                            <Check className="size-4" />
                            Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={rowPending}
                            onClick={() => handleReject(app)}
                          >
                            <X className="size-4" />
                            Reject
                          </Button>
                        </div>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      <AlertDialog
        open={Boolean(approving)}
        onOpenChange={(next) => !isPending && !next && setApproving(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Approve application?</AlertDialogTitle>
            <AlertDialogDescription>
              This will create a new student record for {approving?.student_name}{" "}
              in {approving?.grade_applied_for} and mark this application as
              approved.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isPending}>Cancel</AlertDialogCancel>
            <AlertDialogAction disabled={isPending} onClick={handleApproveConfirm}>
              {isPending ? "Approving..." : "Approve"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
