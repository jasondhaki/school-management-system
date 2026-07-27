"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowLeft, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DetailItem } from "@/components/profile/detail-item";
import { StudentFormDialog } from "@/components/dashboard/student-form-dialog";
import { DeleteAlertDialog } from "@/components/dashboard/delete-alert-dialog";
import { deleteStudent } from "@/lib/actions/students";
import { formatCurrency, formatDate, formatPercentage, gradeTier, initials } from "@/lib/format";
import type {
  AttendanceSummary,
  DisciplineRecordWithReporter,
  InvoiceStatus,
  Student,
  StudentFinanceSummary,
  SubjectAverage,
} from "@/lib/supabase/types";

const TIER_VARIANT = {
  high: "default",
  mid: "secondary",
  low: "destructive",
} as const;

const INVOICE_STATUS_VARIANT: Record<InvoiceStatus, "default" | "secondary" | "outline"> = {
  pending: "outline",
  partial: "secondary",
  paid: "default",
};

export function StudentProfileView({
  student,
  reportCard,
  attendanceSummary,
  disciplineRecords,
  financeSummary,
}: {
  student: Student;
  reportCard: SubjectAverage[];
  attendanceSummary: AttendanceSummary;
  disciplineRecords: DisciplineRecordWithReporter[];
  financeSummary: StudentFinanceSummary;
}) {
  const router = useRouter();
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 p-4 sm:p-8">
      <Button
        variant="ghost"
        size="sm"
        className="w-fit"
        onClick={() => router.push("/")}
      >
        <ArrowLeft className="size-4" />
        Back to Directory
      </Button>

      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-4">
          <Avatar size="lg">
            <AvatarFallback>{initials(student.name)}</AvatarFallback>
          </Avatar>
          <div>
            <h1 className="font-heading text-2xl font-semibold tracking-tight">
              {student.name}
            </h1>
            <div className="mt-1 flex items-center gap-2">
              <Badge variant="secondary">{student.grade}</Badge>
              <span className="text-sm text-muted-foreground">Student</span>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setEditOpen(true)}>
            <Pencil className="size-4" />
            Edit
          </Button>
          <Button variant="destructive" onClick={() => setDeleteOpen(true)}>
            <Trash2 className="size-4" />
            Delete
          </Button>
        </div>
      </div>

      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="health">Health &amp; Safety</TabsTrigger>
          <TabsTrigger value="academic">Academic / Admin</TabsTrigger>
          <TabsTrigger value="conduct">Attendance &amp; Conduct</TabsTrigger>
          <TabsTrigger value="finance">Finance</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-4">
          <Card>
            <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <DetailItem label="Full Name" value={student.name} />
              <DetailItem label="Grade" value={student.grade} />
              <DetailItem label="Date of Birth" value={formatDate(student.date_of_birth)} />
              <DetailItem label="Parent / Guardian Contact" value={student.parent_contact} />
              <DetailItem
                label="Address"
                value={student.address}
                className="sm:col-span-2"
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="health" className="mt-4">
          <Card>
            <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <DetailItem label="Blood Group" value={student.blood_group} />
              <DetailItem label="Emergency Contact" value={student.parent_contact} />
              <DetailItem
                label="Medical Conditions"
                value={student.medical_conditions}
                className="sm:col-span-2"
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="academic" className="mt-4 flex flex-col gap-4">
          <Card>
            <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <DetailItem label="Grade Level" value={student.grade} />
              <DetailItem label="Enrollment Date" value={formatDate(student.enrollment_date)} />
              <DetailItem label="Profile Created" value={formatDate(student.created_at.slice(0, 10))} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Report Card</CardTitle>
              <CardDescription>Current average by subject</CardDescription>
            </CardHeader>
            <CardContent>
              {reportCard.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No grades recorded yet.
                </p>
              ) : (
                <div className="overflow-hidden rounded-xl ring-1 ring-foreground/10">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Subject</TableHead>
                        <TableHead>Average</TableHead>
                        <TableHead>Assessments</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {reportCard.map((row) => (
                        <TableRow key={row.subject_id}>
                          <TableCell className="font-medium">{row.subject_name}</TableCell>
                          <TableCell>
                            <Badge variant={TIER_VARIANT[gradeTier(row.average_percentage)]}>
                              {formatPercentage(row.average_percentage)}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-muted-foreground">
                            {row.assessment_count}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="conduct" className="mt-4 flex flex-col gap-4">
          <Card>
            <CardHeader>
              <CardTitle>Attendance Summary</CardTitle>
              <CardDescription>
                Present rate across {attendanceSummary.total} recorded day
                {attendanceSummary.total === 1 ? "" : "s"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {attendanceSummary.total === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No attendance recorded yet.
                </p>
              ) : (
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
                  <DetailItem
                    label="Present Rate"
                    value={
                      <Badge variant={TIER_VARIANT[gradeTier(attendanceSummary.present_percentage)]}>
                        {formatPercentage(attendanceSummary.present_percentage)}
                      </Badge>
                    }
                  />
                  <DetailItem label="Present" value={attendanceSummary.present} />
                  <DetailItem label="Absent" value={attendanceSummary.absent} />
                  <DetailItem label="Late" value={attendanceSummary.late} />
                  <DetailItem label="Excused" value={attendanceSummary.excused} />
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Disciplinary Records</CardTitle>
              <CardDescription>Logged behavioral incidents</CardDescription>
            </CardHeader>
            <CardContent>
              {disciplineRecords.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No disciplinary records.
                </p>
              ) : (
                <div className="overflow-hidden rounded-xl ring-1 ring-foreground/10">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Title</TableHead>
                        <TableHead>Action Taken</TableHead>
                        <TableHead>Reported By</TableHead>
                        <TableHead>Date</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {disciplineRecords.map((record) => (
                        <TableRow key={record.id}>
                          <TableCell className="font-medium">{record.title}</TableCell>
                          <TableCell className="text-muted-foreground">
                            {record.action_taken || "—"}
                          </TableCell>
                          <TableCell className="text-muted-foreground">
                            {record.reporter_name ?? "—"}
                          </TableCell>
                          <TableCell className="text-muted-foreground">
                            {formatDate(record.incident_date)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="finance" className="mt-4 flex flex-col gap-4">
          <Card>
            <CardHeader>
              <CardDescription>Total Outstanding Balance</CardDescription>
              <CardTitle className="text-3xl">
                <Badge
                  variant={financeSummary.total_outstanding > 0 ? "destructive" : "default"}
                  className="text-base"
                >
                  {formatCurrency(financeSummary.total_outstanding)}
                </Badge>
              </CardTitle>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Invoices</CardTitle>
              <CardDescription>All invoices issued to this student</CardDescription>
            </CardHeader>
            <CardContent>
              {financeSummary.invoices.length === 0 ? (
                <p className="text-sm text-muted-foreground">No invoices yet.</p>
              ) : (
                <div className="overflow-hidden rounded-xl ring-1 ring-foreground/10">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Description</TableHead>
                        <TableHead>Amount Due</TableHead>
                        <TableHead>Paid</TableHead>
                        <TableHead>Balance</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Due Date</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {financeSummary.invoices.map((invoice) => (
                        <TableRow key={invoice.id}>
                          <TableCell className="font-medium">{invoice.description}</TableCell>
                          <TableCell>{formatCurrency(invoice.amount_due)}</TableCell>
                          <TableCell className="text-muted-foreground">
                            {formatCurrency(invoice.total_paid)}
                          </TableCell>
                          <TableCell className="text-muted-foreground">
                            {formatCurrency(Math.max(invoice.balance, 0))}
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant={INVOICE_STATUS_VARIANT[invoice.status]}
                              className="capitalize"
                            >
                              {invoice.status}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-muted-foreground">
                            {formatDate(invoice.due_date)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Payment History</CardTitle>
              <CardDescription>All payments recorded for this student</CardDescription>
            </CardHeader>
            <CardContent>
              {financeSummary.payments.length === 0 ? (
                <p className="text-sm text-muted-foreground">No payments recorded yet.</p>
              ) : (
                <div className="overflow-hidden rounded-xl ring-1 ring-foreground/10">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Invoice</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead>Method</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Recorded By</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {financeSummary.payments.map((payment) => (
                        <TableRow key={payment.id}>
                          <TableCell className="font-medium">
                            {payment.invoice_description}
                          </TableCell>
                          <TableCell>{formatCurrency(payment.amount_paid)}</TableCell>
                          <TableCell className="text-muted-foreground">
                            {payment.payment_method}
                          </TableCell>
                          <TableCell className="text-muted-foreground">
                            {formatDate(payment.payment_date)}
                          </TableCell>
                          <TableCell className="text-muted-foreground">
                            {payment.recorder_name ?? "—"}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <StudentFormDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        student={student}
        onSaved={() => {
          toast.success("Student updated");
          router.refresh();
        }}
      />

      <DeleteAlertDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        entityLabel={student.name}
        onConfirm={() => deleteStudent(student.id)}
        onDeleted={() => {
          toast.success("Student deleted");
          router.push("/");
        }}
      />
    </div>
  );
}
