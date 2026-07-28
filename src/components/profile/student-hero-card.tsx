"use client";

import { toast } from "sonner";
import { Copy, Droplet, Pencil, ShieldAlert, Trash2, User } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { initials } from "@/lib/format";
import type { Student } from "@/lib/supabase/types";

export function StudentHeroCard({
  student,
  rollNumber,
  onEdit,
  onDelete,
}: {
  student: Student;
  rollNumber: string;
  onEdit: () => void;
  onDelete: () => void;
}) {
  function copyContact() {
    navigator.clipboard
      .writeText(student.parent_contact)
      .then(() => toast.success("Guardian contact copied"))
      .catch(() => toast.error("Couldn't copy to clipboard"));
  }

  return (
    <Card className="h-full rounded-2xl border border-slate-100 bg-white p-6 shadow-sm ring-0">
      <div className="flex flex-col items-center gap-4 text-center">
        <Avatar className="size-20 ring-4 ring-slate-50">
          <AvatarFallback className="text-2xl font-semibold">
            {initials(student.name)}
          </AvatarFallback>
        </Avatar>

        <div>
          <h1 className="font-heading text-xl font-semibold tracking-tight text-slate-800">
            {student.name}
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">{rollNumber}</p>
          <Badge variant="secondary" className="mt-2">
            {student.grade}
          </Badge>
        </div>

        <div className="flex w-full gap-2">
          <Button variant="outline" className="flex-1" onClick={onEdit}>
            <Pencil className="size-4" />
            Edit Profile
          </Button>
          <Button variant="destructive" size="icon" onClick={onDelete} aria-label="Delete student">
            <Trash2 className="size-4" />
          </Button>
        </div>

        <div className="flex w-full flex-col gap-2 border-t border-slate-100 pt-4 text-left">
          <div className="flex items-center justify-between gap-2 rounded-lg bg-slate-50/70 px-3 py-2">
            <div className="flex items-center gap-2 text-sm text-slate-600">
              <Droplet className="size-4 text-rose-500" />
              <span>Blood Group</span>
            </div>
            <Badge variant="outline">{student.blood_group ?? "Unknown"}</Badge>
          </div>

          <div className="flex items-start justify-between gap-2 rounded-lg bg-slate-50/70 px-3 py-2">
            <div className="flex items-center gap-2 text-sm text-slate-600">
              <ShieldAlert className="size-4 text-amber-500" />
              <span>Allergies / Medical</span>
            </div>
            <span className="max-w-[55%] text-right text-sm text-slate-700">
              {student.medical_conditions || "None recorded"}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2 rounded-lg bg-slate-50/70 px-3 py-2">
            <div className="flex items-center gap-2 text-sm text-slate-600">
              <User className="size-4 text-sky-500" />
              <span>Guardian Contact</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="max-w-[120px] truncate text-sm text-slate-700">
                {student.parent_contact}
              </span>
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={copyContact}
                aria-label="Copy guardian contact"
              >
                <Copy className="size-3.5" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}
