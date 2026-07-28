"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { toast } from "sonner";
import { ClipboardCheck, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { listAttendanceByDate, bulkUpsertAttendance } from "@/lib/actions/attendance";
import { ATTENDANCE_STATUS_VARIANT } from "@/lib/status-badges";
import type { Attendance, AttendanceStatus, Student } from "@/lib/supabase/types";

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

const STATUS_LABEL: Record<AttendanceStatus, string> = {
  present: "Present",
  absent: "Absent",
  late: "Late",
  excused: "Excused",
};

const BULK_ACTIONS: AttendanceStatus[] = ["present", "absent", "late", "excused"];

export function AttendanceView({ students }: { students: Student[] }) {
  const [date, setDate] = useState(today());
  const [records, setRecords] = useState<Attendance[]>([]);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [query, setQuery] = useState("");
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    let cancelled = false;
    // Mark loading before kicking off the fetch for the newly selected date.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true);
    listAttendanceByDate(date)
      .then((data) => {
        if (!cancelled) setRecords(data);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [date]);

  const statusByStudent = useMemo(() => {
    const map = new Map<string, Attendance>();
    for (const r of records) map.set(r.student_id, r);
    return map;
  }, [records]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return students;
    return students.filter(
      (s) => s.name.toLowerCase().includes(q) || s.grade.toLowerCase().includes(q)
    );
  }, [students, query]);

  const allFilteredSelected =
    filtered.length > 0 && filtered.every((s) => selected.has(s.id));

  function toggleAll() {
    setSelected((prev) => {
      if (allFilteredSelected) {
        const next = new Set(prev);
        for (const s of filtered) next.delete(s.id);
        return next;
      }
      const next = new Set(prev);
      for (const s of filtered) next.add(s.id);
      return next;
    });
  }

  function toggleOne(studentId: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(studentId)) next.delete(studentId);
      else next.add(studentId);
      return next;
    });
  }

  function refresh() {
    setLoading(true);
    listAttendanceByDate(date)
      .then(setRecords)
      .finally(() => setLoading(false));
  }

  function applyBulkStatus(status: AttendanceStatus) {
    const studentIds = Array.from(selected);
    startTransition(async () => {
      const result = await bulkUpsertAttendance({ date, status, student_ids: studentIds });
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success(
        `Marked ${studentIds.length} student${studentIds.length === 1 ? "" : "s"} as ${STATUS_LABEL[status].toLowerCase()}`
      );
      setSelected(new Set());
      refresh();
    });
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <Input
            type="date"
            value={date}
            onChange={(e) => {
              setSelected(new Set());
              setDate(e.target.value);
            }}
            className="w-fit"
          />
          <Button variant="outline" size="sm" onClick={() => setDate(today())}>
            Today
          </Button>
        </div>
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search students..."
            className="pl-8"
          />
        </div>
      </div>

      {selected.size > 0 && (
        <Card>
          <CardContent className="flex flex-wrap items-center gap-3">
            <span className="text-sm font-medium">
              {selected.size} student{selected.size === 1 ? "" : "s"} selected
            </span>
            <div className="flex flex-wrap gap-2">
              {BULK_ACTIONS.map((status) => (
                <Button
                  key={status}
                  size="sm"
                  variant={status === "absent" ? "destructive" : "outline"}
                  disabled={isPending}
                  onClick={() => applyBulkStatus(status)}
                >
                  Mark {STATUS_LABEL[status]}
                </Button>
              ))}
              <Button
                size="sm"
                variant="ghost"
                disabled={isPending}
                onClick={() => setSelected(new Set())}
              >
                Clear
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="overflow-hidden rounded-xl ring-1 ring-foreground/10">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-10">
                <Checkbox
                  checked={allFilteredSelected}
                  onCheckedChange={toggleAll}
                  aria-label="Select all students"
                  disabled={filtered.length === 0}
                />
              </TableHead>
              <TableHead>Student</TableHead>
              <TableHead>Grade</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell colSpan={4}>
                    <Skeleton className="h-5 w-full" />
                  </TableCell>
                </TableRow>
              ))
            ) : filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="h-auto p-0">
                  {students.length === 0 ? (
                    <EmptyState
                      icon={ClipboardCheck}
                      title="No students in the directory yet"
                      description="Register students before you can take attendance."
                    />
                  ) : (
                    <EmptyState icon={Search} title="No students match your search" />
                  )}
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((student) => {
                const record = statusByStudent.get(student.id);
                return (
                  <TableRow key={student.id}>
                    <TableCell>
                      <Checkbox
                        checked={selected.has(student.id)}
                        onCheckedChange={() => toggleOne(student.id)}
                        aria-label={`Select ${student.name}`}
                      />
                    </TableCell>
                    <TableCell className="font-medium">{student.name}</TableCell>
                    <TableCell>
                      <Badge variant="secondary">{student.grade}</Badge>
                    </TableCell>
                    <TableCell>
                      {record ? (
                        <Badge variant={ATTENDANCE_STATUS_VARIANT[record.status]}>
                          {STATUS_LABEL[record.status]}
                        </Badge>
                      ) : (
                        <span className="text-sm text-muted-foreground">Not marked</span>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
