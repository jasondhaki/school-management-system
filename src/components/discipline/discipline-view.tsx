"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { MoreHorizontal, Plus, Search, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { DisciplineFormDialog } from "@/components/discipline/discipline-form-dialog";
import { DeleteAlertDialog } from "@/components/dashboard/delete-alert-dialog";
import { deleteDisciplineRecord } from "@/lib/actions/discipline";
import { formatDate } from "@/lib/format";
import type {
  DisciplineRecordWithStudent,
  Personnel,
  Student,
} from "@/lib/supabase/types";

export function DisciplineView({
  records,
  students,
  reporters,
}: {
  records: DisciplineRecordWithStudent[];
  students: Student[];
  reporters: Personnel[];
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<DisciplineRecordWithStudent | undefined>();
  const [deleting, setDeleting] = useState<DisciplineRecordWithStudent | undefined>();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return records;
    return records.filter(
      (r) =>
        r.student_name.toLowerCase().includes(q) ||
        r.title.toLowerCase().includes(q)
    );
  }, [records, query]);

  function refresh() {
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search incidents..."
            className="pl-8"
          />
        </div>
        <Button
          onClick={() => {
            setEditing(undefined);
            setFormOpen(true);
          }}
        >
          <Plus className="size-4" />
          Log Incident
        </Button>
      </div>

      <div className="overflow-hidden rounded-xl ring-1 ring-foreground/10">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Student</TableHead>
              <TableHead>Title</TableHead>
              <TableHead>Action Taken</TableHead>
              <TableHead>Date</TableHead>
              <TableHead className="w-10" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="h-auto p-0">
                  {records.length === 0 ? (
                    <EmptyState
                      icon={ShieldAlert}
                      title="No incidents logged yet"
                      description="Log an incident to start tracking student conduct."
                      action={{
                        label: "Log Incident",
                        onClick: () => {
                          setEditing(undefined);
                          setFormOpen(true);
                        },
                      }}
                    />
                  ) : (
                    <EmptyState icon={Search} title="No incidents match your search" />
                  )}
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((record) => (
                <TableRow key={record.id}>
                  <TableCell className="font-medium">{record.student_name}</TableCell>
                  <TableCell>{record.title}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {record.action_taken || "—"}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {formatDate(record.incident_date)}
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger
                        render={
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label={`Actions for ${record.title}`}
                          />
                        }
                      >
                        <MoreHorizontal className="size-4" />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          onClick={() => {
                            setEditing(record);
                            setFormOpen(true);
                          }}
                        >
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          variant="destructive"
                          onClick={() => setDeleting(record)}
                        >
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <DisciplineFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        record={editing}
        students={students}
        reporters={reporters}
        onSaved={() => {
          toast.success(editing ? "Incident updated" : "Incident logged");
          refresh();
        }}
      />

      <DeleteAlertDialog
        open={Boolean(deleting)}
        onOpenChange={(next) => !next && setDeleting(undefined)}
        entityLabel={deleting?.title ?? "this incident"}
        onConfirm={() => deleteDisciplineRecord(deleting!.id, deleting!.student_id)}
        onDeleted={() => {
          toast.success("Incident deleted");
          refresh();
        }}
      />
    </div>
  );
}
