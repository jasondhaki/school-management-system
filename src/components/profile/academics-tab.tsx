"use client";

import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { BookOpen } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { ACCENT_HEX } from "@/components/edudash/theme";
import { formatDate } from "@/lib/format";
import type { ExamResult, GpaProgressionPoint } from "@/lib/actions/grades";

const chartConfig = {
  gpa: { label: "GPA", color: ACCENT_HEX.teal },
} satisfies ChartConfig;

export function AcademicsTab({
  gpaProgression,
  examResults,
}: {
  gpaProgression: GpaProgressionPoint[];
  examResults: ExamResult[];
}) {
  return (
    <div className="flex flex-col gap-6">
      <Card className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm ring-0">
        <CardHeader className="px-0 pt-0">
          <CardTitle>Grade Point Progression</CardTitle>
          <CardDescription>GPA trend across recent terms</CardDescription>
        </CardHeader>
        <ChartContainer config={chartConfig} className="aspect-auto h-64 w-full">
          <AreaChart data={gpaProgression} margin={{ left: 0, right: 12, top: 8 }}>
            <defs>
              <linearGradient id="fill-gpa" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--color-gpa)" stopOpacity={0.35} />
                <stop offset="95%" stopColor="var(--color-gpa)" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="term" tickLine={false} axisLine={false} tickMargin={8} />
            <YAxis domain={[0, 4]} tickLine={false} axisLine={false} tickMargin={8} width={32} />
            <ChartTooltip content={<ChartTooltipContent />} />
            <Area
              type="monotone"
              dataKey="gpa"
              stroke="var(--color-gpa)"
              fill="url(#fill-gpa)"
              strokeWidth={2}
              isAnimationActive={false}
            />
          </AreaChart>
        </ChartContainer>
      </Card>

      <Card className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm ring-0">
        <CardHeader className="px-0 pt-0">
          <CardTitle>Exam Results</CardTitle>
          <CardDescription>Most recent assessments across all subjects</CardDescription>
        </CardHeader>
        <CardContent className="px-0 pb-0">
          {examResults.length === 0 ? (
            <EmptyState icon={BookOpen} title="No exam results recorded yet" />
          ) : (
            <div className="overflow-hidden rounded-xl ring-1 ring-slate-100">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Exam Name</TableHead>
                    <TableHead>Subject</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Marks Obtained</TableHead>
                    <TableHead>Grade</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {examResults.map((exam) => (
                    <TableRow key={exam.id}>
                      <TableCell className="font-medium">{exam.exam_name}</TableCell>
                      <TableCell className="text-slate-600">{exam.subject_name}</TableCell>
                      <TableCell className="text-slate-600">{formatDate(exam.date)}</TableCell>
                      <TableCell className="text-slate-600">
                        {exam.marks_obtained} / {exam.max_score}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{exam.grade_letter}</Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={exam.status === "pass" ? "success" : "destructive"} className="capitalize">
                          {exam.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
