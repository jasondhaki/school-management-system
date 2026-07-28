"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { BookOpen, GraduationCap, Pencil, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreHorizontal } from "lucide-react";
import { SubjectFormDialog } from "@/components/academics/subject-form-dialog";
import { GradeFormDialog } from "@/components/academics/grade-form-dialog";
import { DeleteAlertDialog } from "@/components/dashboard/delete-alert-dialog";
import { listGradesBySubject, deleteGrade } from "@/lib/actions/grades";
import { formatDate, formatPercentage, gradeTier } from "@/lib/format";
import type {
  GradeWithStudent,
  Personnel,
  Student,
  SubjectWithTeacher,
} from "@/lib/supabase/types";

const TIER_VARIANT = {
  high: "default",
  mid: "secondary",
  low: "destructive",
} as const;

export function GradebookView({
  subjects,
  students,
  teachers,
}: {
  subjects: SubjectWithTeacher[];
  students: Student[];
  teachers: Personnel[];
}) {
  const router = useRouter();
  // Always a string (never undefined) so the Select stays controlled from
  // the very first render — Base UI warns if a component switches between
  // uncontrolled (undefined) and controlled (defined) across renders.
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>(
    subjects[0]?.id ?? ""
  );
  const [grades, setGrades] = useState<GradeWithStudent[]>([]);
  const [loadingGrades, setLoadingGrades] = useState(false);

  const [subjectFormOpen, setSubjectFormOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState<SubjectWithTeacher | undefined>();

  const [gradeFormOpen, setGradeFormOpen] = useState(false);
  const [editingGrade, setEditingGrade] = useState<GradeWithStudent | undefined>();
  const [gradeFormStudentId, setGradeFormStudentId] = useState<string | undefined>();

  const [deletingGrade, setDeletingGrade] = useState<GradeWithStudent | undefined>();

  const selectedSubject = subjects.find((s) => s.id === selectedSubjectId);

  // Keep the selection valid as the subjects list changes (e.g. a new
  // subject is created) without an effect: adjust state directly during
  // render, React's recommended pattern for derived state resets.
  const [prevSubjects, setPrevSubjects] = useState(subjects);
  if (subjects !== prevSubjects) {
    setPrevSubjects(subjects);
    if (!selectedSubjectId || !subjects.some((s) => s.id === selectedSubjectId)) {
      setSelectedSubjectId(subjects[0]?.id ?? "");
    }
  }

  useEffect(() => {
    if (!selectedSubjectId) return;
    let cancelled = false;
    // Standard "mark loading before kicking off the fetch" pattern for
    // synchronizing with the external grades data source.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoadingGrades(true);
    listGradesBySubject(selectedSubjectId)
      .then((data) => {
        if (!cancelled) setGrades(data);
      })
      .finally(() => {
        if (!cancelled) setLoadingGrades(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedSubjectId]);

  function refreshGrades() {
    if (!selectedSubjectId) return;
    setLoadingGrades(true);
    listGradesBySubject(selectedSubjectId)
      .then(setGrades)
      .finally(() => setLoadingGrades(false));
  }

  const classSummary = useMemo(() => {
    return students.map((student) => {
      const studentGrades = grades.filter((g) => g.student_id === student.id);
      const average = studentGrades.length
        ? studentGrades.reduce((sum, g) => sum + (g.score / g.max_score) * 100, 0) /
          studentGrades.length
        : null;
      return { student, average, count: studentGrades.length };
    });
  }, [students, grades]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <Select
            value={selectedSubjectId}
            onValueChange={(value) => setSelectedSubjectId(value ?? "")}
          >
            <SelectTrigger className="w-full sm:w-64">
              <SelectValue placeholder="Select a subject">
                {(value: string | null) => subjects.find((s) => s.id === value)?.name}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {subjects.map((subject) => (
                <SelectItem key={subject.id} value={subject.id}>
                  {subject.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {selectedSubject && (
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Edit subject"
              onClick={() => {
                setEditingSubject(selectedSubject);
                setSubjectFormOpen(true);
              }}
            >
              <Pencil className="size-4" />
            </Button>
          )}
        </div>
        <Button
          variant="outline"
          onClick={() => {
            setEditingSubject(undefined);
            setSubjectFormOpen(true);
          }}
        >
          <Plus className="size-4" />
          New Subject
        </Button>
      </div>

      {!selectedSubject ? (
        <Card>
          <CardContent className="py-10 text-center text-sm text-muted-foreground">
            No subjects yet. Click &quot;New Subject&quot; to create one and start
            recording grades.
          </CardContent>
        </Card>
      ) : (
        <>
          <p className="text-sm text-muted-foreground">
            Teacher: {selectedSubject.teacher_name ?? "Unassigned"}
          </p>

          <Card>
            <CardHeader>
              <CardTitle>Class Summary</CardTitle>
              <CardDescription>
                Every student&apos;s running average in {selectedSubject.name}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-hidden rounded-xl ring-1 ring-foreground/10">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Student</TableHead>
                      <TableHead>Grade</TableHead>
                      <TableHead>Average</TableHead>
                      <TableHead>Assessments</TableHead>
                      <TableHead className="w-32" />
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {loadingGrades ? (
                      Array.from({ length: 3 }).map((_, i) => (
                        <TableRow key={i}>
                          <TableCell colSpan={5}>
                            <Skeleton className="h-5 w-full" />
                          </TableCell>
                        </TableRow>
                      ))
                    ) : classSummary.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} className="h-auto p-0">
                          <EmptyState
                            icon={GraduationCap}
                            title="No students in the directory yet"
                            description="Register students before recording grades."
                          />
                        </TableCell>
                      </TableRow>
                    ) : (
                      classSummary.map(({ student, average, count }) => (
                        <TableRow key={student.id}>
                          <TableCell className="font-medium">{student.name}</TableCell>
                          <TableCell>
                            <Badge variant="secondary">{student.grade}</Badge>
                          </TableCell>
                          <TableCell>
                            {average === null ? (
                              <span className="text-muted-foreground">No grades yet</span>
                            ) : (
                              <Badge variant={TIER_VARIANT[gradeTier(average)]}>
                                {formatPercentage(average)}
                              </Badge>
                            )}
                          </TableCell>
                          <TableCell className="text-muted-foreground">{count}</TableCell>
                          <TableCell>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setEditingGrade(undefined);
                                setGradeFormStudentId(student.id);
                                setGradeFormOpen(true);
                              }}
                            >
                              <Plus className="size-4" />
                              Add Grade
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

          <Card>
            <CardHeader>
              <CardTitle>Grade Records</CardTitle>
              <CardDescription>
                All recorded assessments for {selectedSubject.name}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-hidden rounded-xl ring-1 ring-foreground/10">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Student</TableHead>
                      <TableHead>Assessment</TableHead>
                      <TableHead>Score</TableHead>
                      <TableHead>Percentage</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead className="w-10" />
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {loadingGrades ? (
                      Array.from({ length: 3 }).map((_, i) => (
                        <TableRow key={i}>
                          <TableCell colSpan={6}>
                            <Skeleton className="h-5 w-full" />
                          </TableCell>
                        </TableRow>
                      ))
                    ) : grades.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} className="h-auto p-0">
                          <EmptyState
                            icon={BookOpen}
                            title="No grades recorded yet"
                            description="Add an assessment score to start building this subject's grade records."
                            action={{
                              label: "Add Grade",
                              onClick: () => {
                                setEditingGrade(undefined);
                                setGradeFormStudentId(undefined);
                                setGradeFormOpen(true);
                              },
                            }}
                          />
                        </TableCell>
                      </TableRow>
                    ) : (
                      grades.map((g) => {
                        const pct = (g.score / g.max_score) * 100;
                        return (
                          <TableRow key={g.id}>
                            <TableCell className="font-medium">{g.student_name}</TableCell>
                            <TableCell>{g.assessment_name}</TableCell>
                            <TableCell className="text-muted-foreground">
                              {g.score} / {g.max_score}
                            </TableCell>
                            <TableCell>
                              <Badge variant={TIER_VARIANT[gradeTier(pct)]}>
                                {formatPercentage(pct)}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-muted-foreground">
                              {formatDate(g.date_recorded)}
                            </TableCell>
                            <TableCell>
                              <DropdownMenu>
                                <DropdownMenuTrigger
                                  render={
                                    <Button
                                      variant="ghost"
                                      size="icon-sm"
                                      aria-label={`Actions for ${g.assessment_name}`}
                                    />
                                  }
                                >
                                  <MoreHorizontal className="size-4" />
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  <DropdownMenuItem
                                    onClick={() => {
                                      setEditingGrade(g);
                                      setGradeFormStudentId(undefined);
                                      setGradeFormOpen(true);
                                    }}
                                  >
                                    Edit
                                  </DropdownMenuItem>
                                  <DropdownMenuItem
                                    variant="destructive"
                                    onClick={() => setDeletingGrade(g)}
                                  >
                                    Delete
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </TableCell>
                          </TableRow>
                        );
                      })
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </>
      )}

      <SubjectFormDialog
        open={subjectFormOpen}
        onOpenChange={setSubjectFormOpen}
        subject={editingSubject}
        teachers={teachers}
        onSaved={() => {
          toast.success(editingSubject ? "Subject updated" : "Subject created");
          router.refresh();
        }}
      />

      {selectedSubjectId && (
        <GradeFormDialog
          open={gradeFormOpen}
          onOpenChange={setGradeFormOpen}
          subjectId={selectedSubjectId}
          students={students}
          grade={editingGrade}
          defaultStudentId={gradeFormStudentId}
          onSaved={() => {
            toast.success(editingGrade ? "Grade updated" : "Grade recorded");
            refreshGrades();
          }}
        />
      )}

      <DeleteAlertDialog
        open={Boolean(deletingGrade)}
        onOpenChange={(next) => !next && setDeletingGrade(undefined)}
        entityLabel={
          deletingGrade
            ? `${deletingGrade.assessment_name} (${deletingGrade.student_name})`
            : "this grade"
        }
        onConfirm={() => deleteGrade(deletingGrade!.id, deletingGrade!.student_id)}
        onDeleted={() => {
          toast.success("Grade deleted");
          refreshGrades();
        }}
      />
    </div>
  );
}
