"use client";

import Link from "next/link";
import { toast } from "sonner";
import { ArrowRight, ShieldAlert } from "lucide-react";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { AtRiskStudent } from "@/lib/actions/students-analytics";

const SEVERITY_VARIANT = {
  high: "destructive",
  medium: "warning",
} as const;

export function StudentsTabAtRiskWatchlist({ items }: { items: AtRiskStudent[] }) {
  return (
    <Card className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm ring-0">
      <CardHeader className="px-0 pt-0">
        <CardTitle>At-Risk Watchlist</CardTitle>
        <CardDescription>Students who need immediate intervention</CardDescription>
      </CardHeader>

      {items.length === 0 ? (
        <EmptyState icon={ShieldAlert} title="No students flagged right now" />
      ) : (
        <div className="overflow-hidden rounded-xl ring-1 ring-slate-100">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Student</TableHead>
                <TableHead>Grade / Class</TableHead>
                <TableHead>Issue</TableHead>
                <TableHead className="w-28" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((student) => {
                const isSample = student.id.startsWith("sample-");
                return (
                  <TableRow key={student.id}>
                    <TableCell className="font-medium">{student.name}</TableCell>
                    <TableCell className="text-slate-600">{student.grade}</TableCell>
                    <TableCell>
                      <Badge variant={SEVERITY_VARIANT[student.severity]}>{student.issue}</Badge>
                    </TableCell>
                    <TableCell>
                      {isSample ? (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => toast.info("This is sample data — real flags will link to a student profile.")}
                        >
                          View
                          <ArrowRight className="size-3.5" />
                        </Button>
                      ) : (
                        <Button size="sm" variant="outline" nativeButton={false} render={<Link href={`/students/${student.id}`} />}>
                          View
                          <ArrowRight className="size-3.5" />
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}
    </Card>
  );
}
