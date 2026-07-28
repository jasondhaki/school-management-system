"use client";

import { toast } from "sonner";
import { Award, Download, FileText } from "lucide-react";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/format";
import type { TeacherDocuments } from "@/lib/actions/teachers";

export function TeacherDocumentsTab({ documents }: { documents: TeacherDocuments }) {
  function handleDownload(label: string) {
    toast.info(`${label} — connect a payroll/document system to enable downloads.`);
  }

  return (
    <div className="flex flex-col gap-6">
      <Card className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm ring-0">
        <CardHeader className="px-0 pt-0">
          <CardTitle>Teaching Certifications</CardTitle>
          <CardDescription>Degrees and certifications on file</CardDescription>
        </CardHeader>
        <ul className="flex flex-col gap-2">
          {documents.certifications.map((cert) => (
            <li
              key={cert.id}
              className="flex items-center justify-between gap-3 rounded-xl bg-slate-50/70 px-4 py-3"
            >
              <div className="flex items-center gap-3">
                <span className="flex size-9 items-center justify-center rounded-full bg-sky-100 text-sky-600">
                  <Award className="size-4" />
                </span>
                <div className="flex flex-col gap-0.5">
                  <span className="text-sm font-medium text-slate-800">{cert.name}</span>
                  <span className="text-xs text-slate-500">
                    {cert.issuedBy} · Issued {formatDate(cert.issuedDate)}
                  </span>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </Card>

      <Card className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm ring-0">
        <CardHeader className="px-0 pt-0">
          <CardTitle>Contract Details</CardTitle>
          <CardDescription>Current employment contract</CardDescription>
        </CardHeader>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          <div className="flex flex-col gap-1 rounded-xl bg-slate-50/70 px-4 py-3">
            <span className="text-xs text-slate-500">Contract Type</span>
            <Badge variant="secondary" className="w-fit">
              {documents.contract.type}
            </Badge>
          </div>
          <div className="flex flex-col gap-1 rounded-xl bg-slate-50/70 px-4 py-3">
            <span className="text-xs text-slate-500">Start Date</span>
            <span className="text-sm text-slate-700">{formatDate(documents.contract.startDate)}</span>
          </div>
          <div className="flex flex-col gap-1 rounded-xl bg-slate-50/70 px-4 py-3">
            <span className="text-xs text-slate-500">Renewal Date</span>
            <span className="text-sm text-slate-700">{formatDate(documents.contract.renewalDate)}</span>
          </div>
        </div>
      </Card>

      <Card className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm ring-0">
        <CardHeader className="px-0 pt-0">
          <CardTitle>Payslips</CardTitle>
          <CardDescription>Monthly payroll history</CardDescription>
        </CardHeader>
        <ul className="flex flex-col gap-2">
          {documents.payslips.map((slip) => (
            <li
              key={slip.id}
              className="flex items-center justify-between gap-3 rounded-xl bg-slate-50/70 px-4 py-3"
            >
              <div className="flex items-center gap-3">
                <span className="flex size-9 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                  <FileText className="size-4" />
                </span>
                <div className="flex flex-col gap-0.5">
                  <span className="text-sm font-medium text-slate-800">{slip.month}</span>
                  <span className="text-xs text-slate-500">Net Pay ${slip.netPay.toFixed(2)}</span>
                </div>
              </div>
              <Button variant="ghost" size="sm" onClick={() => handleDownload(`${slip.month} payslip`)}>
                <Download className="size-4" />
                Download
              </Button>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
