"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { GraduationCap, Pencil } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { GradeFormDialog } from "@/components/academics/grade-form-dialog";
import { getTeacherClassStudents } from "@/lib/actions/teachers";
import { formatPercentage, gradeTier } from "@/lib/format";
import type { Student } from "@/lib/supabase/types";
import type { TeacherClassStudent, TeacherClassSummary } from "@/lib/actions/teachers";

const TIER_VARIANT = {
  high: "success",
  mid: "warning",
  low: "destructive",
} as const;

export function TeacherClassesTab({
  classes,
  isSample,
  students,
}: {
  classes: TeacherClassSummary[];
  isSample: boolean;
  students: Student[];
}) {
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>(classes[0]?.subjectId ?? "");
  const [classStudents, setClassStudents] = useState<TeacherClassStudent[]>([]);
  const [loading, setLoading] = useState(false);

  const [gradeFormOpen, setGradeFormOpen] = useState(false);
  const [gradeFormStudentId, setGradeFormStudentId] = useState<string | undefined>();

  const selectedClass = classes.find((c) => c.subjectId === selectedSubjectId);

  function loadClassStudents(subjectId: string) {
    setLoading(true);
    getTeacherClassStudents(subjectId)
      .then((result) => setClassStudents(result.items))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    if (!selectedSubjectId) return;
    let cancelled = false;
    // Standard "mark loading before kicking off the fetch" pattern for
    // synchronizing with the external grades data source.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true);
    getTeacherClassStudents(selectedSubjectId)
      .then((result) => {
        if (!cancelled) setClassStudents(result.items);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedSubjectId]);

  function openInputGrade(studentId: string) {
    if (isSample) {
      toast.info("This is sample data — assign a real subject to this teacher to record grades.");
      return;
    }
    setGradeFormStudentId(studentId);
    setGradeFormOpen(true);
  }

  return (
    <div className="flex flex-col gap-6">
      <Card className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm ring-0">
        <CardHeader className="px-0 pt-0">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>Classes &amp; Student Marks</CardTitle>
              <CardDescription>
                {selectedClass ? `Enrolled students in ${selectedClass.className}` : "Select a class"}
              </CardDescription>
            </div>
            <Select value={selectedSubjectId} onValueChange={(value) => setSelectedSubjectId(value ?? "")}>
              <SelectTrigger className="w-full sm:w-64">
                <SelectValue placeholder="Select a class">
                  {(value: string | null) => classes.find((c) => c.subjectId === value)?.className}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {classes.map((c) => (
                  <SelectItem key={c.subjectId} value={c.subjectId}>
                    {c.className}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardHeader>

        <CardContent className="px-0 pb-0">
          <div className="overflow-hidden rounded-xl ring-1 ring-slate-100">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Student</TableHead>
                  <TableHead>Latest Mark %</TableHead>
                  <TableHead>CGPA</TableHead>
                  <TableHead className="w-36" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  Array.from({ length: 3 }).map((_, i) => (
                    <TableRow key={i}>
                      <TableCell colSpan={4}>
                        <Skeleton className="h-5 w-full" />
                      </TableCell>
                    </TableRow>
                  ))
                ) : classStudents.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="h-auto p-0">
                      <EmptyState
                        icon={GraduationCap}
                        title="No students recorded in this class yet"
                        description="Grades will appear here once assessments are entered for this subject."
                      />
                    </TableCell>
                  </TableRow>
                ) : (
                  classStudents.map((student) => (
                    <TableRow key={student.studentId}>
                      <TableCell className="font-medium">{student.studentName}</TableCell>
                      <TableCell>
                        {student.latestMarkPercentage === null ? (
                          <span className="text-slate-400">No marks yet</span>
                        ) : (
                          <Badge variant={TIER_VARIANT[gradeTier(student.latestMarkPercentage)]}>
                            {formatPercentage(student.latestMarkPercentage)}
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-slate-600">{student.cgpa.toFixed(2)}</TableCell>
                      <TableCell>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => openInputGrade(student.studentId)}
                        >
                          <Pencil className="size-3.5" />
                          Input Grade
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {!isSample && selectedSubjectId && (
        <GradeFormDialog
          open={gradeFormOpen}
          onOpenChange={setGradeFormOpen}
          subjectId={selectedSubjectId}
          students={students}
          defaultStudentId={gradeFormStudentId}
          onSaved={() => {
            toast.success("Grade recorded");
            loadClassStudents(selectedSubjectId);
          }}
        />
      )}
    </div>
  );
}
