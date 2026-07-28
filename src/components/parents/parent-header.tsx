"use client";

import { useRouter } from "next/navigation";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { Student } from "@/lib/supabase/types";

export function ParentDashboardHeader({
  students,
  selectedStudentId,
}: {
  students: Student[];
  selectedStudentId: string;
}) {
  const router = useRouter();

  return (
    <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="font-heading text-2xl font-semibold tracking-tight text-slate-900">Parent Dashboard</h1>
        <p className="text-sm text-slate-500">A snapshot of your child&apos;s school life</p>
      </div>

      <div className="flex items-center gap-3">
        <span className="text-sm font-medium text-slate-500">Viewing Profile For:</span>
        <Select
          value={selectedStudentId}
          onValueChange={(value) => {
            if (value) router.push(`/parents?child=${value}`);
          }}
        >
          <SelectTrigger className="w-full min-w-[220px] sm:w-64">
            <SelectValue placeholder="Select a child">
              {(value: string | null) => students.find((s) => s.id === value)?.name ?? "Select a child"}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            {students.map((s) => (
              <SelectItem key={s.id} value={s.id}>
                {s.name} · {s.grade}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
