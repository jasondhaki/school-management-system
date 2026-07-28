"use client";

import { Briefcase, GraduationCap, Mail, Pencil, Phone, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { initials } from "@/lib/format";
import type { Personnel } from "@/lib/supabase/types";
import type { TeacherClassSummary } from "@/lib/actions/teachers";

const SAMPLE_QUALIFICATION_CHIPS = ["M.Sc. Physics", "5 Yrs Exp", "Full-Time"];

function yearsSince(dateString: string): number {
  const ms = Date.now() - new Date(`${dateString}T00:00:00`).getTime();
  return Math.max(0, Math.floor(ms / (365.25 * 24 * 60 * 60 * 1000)));
}

function qualificationChips(person: Personnel): string[] {
  const highestQualification = person.qualifications?.split(",")[0]?.trim();
  const experienceChip = person.hire_date ? `${yearsSince(person.hire_date)} Yrs Exp` : null;

  if (!highestQualification && !experienceChip) return SAMPLE_QUALIFICATION_CHIPS;

  return [
    highestQualification ?? SAMPLE_QUALIFICATION_CHIPS[0]!,
    experienceChip ?? SAMPLE_QUALIFICATION_CHIPS[1]!,
    // No employment-type column exists in the schema, so this chip is a
    // fixed default rather than a value read from a record.
    "Full-Time",
  ];
}

export function TeacherHeroCard({
  teacher,
  classes,
  onEdit,
  onDelete,
}: {
  teacher: Personnel;
  classes: TeacherClassSummary[];
  onEdit: () => void;
  onDelete: () => void;
}) {
  const primarySubject = classes[0]?.subjectName ?? teacher.department;

  function copyEmail() {
    if (!teacher.email) return;
    navigator.clipboard
      .writeText(teacher.email)
      .then(() => toast.success("Email copied"))
      .catch(() => toast.error("Couldn't copy to clipboard"));
  }

  return (
    <Card className="h-full rounded-2xl border border-slate-100 bg-white p-6 shadow-sm ring-0">
      <div className="flex flex-col items-center gap-4 text-center">
        <Avatar className="size-20 ring-4 ring-slate-50">
          <AvatarFallback className="text-2xl font-semibold">{initials(teacher.name)}</AvatarFallback>
        </Avatar>

        <div>
          <h1 className="font-heading text-xl font-semibold tracking-tight text-slate-800">
            {teacher.name}
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">{teacher.role}</p>
          <Badge variant="secondary" className="mt-2">
            {primarySubject}
          </Badge>
        </div>

        {classes.length > 0 && (
          <div className="flex flex-wrap items-center justify-center gap-1.5">
            {classes.map((c) => (
              <Badge key={c.subjectId} variant="outline">
                {c.className}
              </Badge>
            ))}
          </div>
        )}

        <div className="flex w-full gap-2">
          <Button variant="outline" className="flex-1" onClick={onEdit}>
            <Pencil className="size-4" />
            Edit Details
          </Button>
          <Button variant="destructive" size="icon" onClick={onDelete} aria-label="Delete teacher">
            <Trash2 className="size-4" />
          </Button>
        </div>

        <div className="flex w-full flex-wrap items-center justify-center gap-1.5 border-t border-slate-100 pt-4">
          {qualificationChips(teacher).map((chip) => (
            <Badge key={chip} variant="outline" className="gap-1">
              <GraduationCap className="size-3" />
              {chip}
            </Badge>
          ))}
        </div>

        <div className="flex w-full flex-col gap-2 text-left">
          <div className="flex items-center justify-between gap-2 rounded-lg bg-slate-50/70 px-3 py-2">
            <div className="flex items-center gap-2 text-sm text-slate-600">
              <Mail className="size-4 text-sky-500" />
              <span>Email</span>
            </div>
            <button
              type="button"
              onClick={copyEmail}
              className="max-w-[55%] truncate text-right text-sm text-slate-700 hover:underline"
            >
              {teacher.email ?? "Not on file"}
            </button>
          </div>

          <div className="flex items-center justify-between gap-2 rounded-lg bg-slate-50/70 px-3 py-2">
            <div className="flex items-center gap-2 text-sm text-slate-600">
              <Phone className="size-4 text-emerald-500" />
              <span>Phone</span>
            </div>
            <span className="max-w-[55%] truncate text-right text-sm text-slate-700">
              {teacher.phone ?? "Not on file"}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2 rounded-lg bg-slate-50/70 px-3 py-2">
            <div className="flex items-center gap-2 text-sm text-slate-600">
              <Briefcase className="size-4 text-amber-500" />
              <span>Department</span>
            </div>
            <span className="max-w-[55%] truncate text-right text-sm text-slate-700">
              {teacher.department}
            </span>
          </div>
        </div>
      </div>
    </Card>
  );
}
