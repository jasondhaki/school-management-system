import Link from "next/link";
import { Mail, MessageSquare, Phone } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { initials } from "@/lib/format";
import type { HomeroomTeacherInfo } from "@/lib/actions/parents";

export function ParentTeacherCard({ teacher }: { teacher: HomeroomTeacherInfo }) {
  return (
    <Card className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <CardHeader className="px-0 pt-0">
        <CardTitle>Homeroom Teacher</CardTitle>
        <CardDescription>Primary point of contact</CardDescription>
      </CardHeader>

      <div className="flex items-center gap-3">
        <Avatar className="size-12 ring-4 ring-slate-50">
          <AvatarFallback className="text-base font-semibold">{initials(teacher.name)}</AvatarFallback>
        </Avatar>
        <div className="flex flex-col">
          <span className="text-sm font-semibold text-slate-800">{teacher.name}</span>
          <span className="text-xs text-slate-500">{teacher.subjectName}</span>
        </div>
      </div>

      <div className="flex flex-col gap-1.5 text-xs text-slate-500">
        {teacher.email && (
          <span className="flex items-center gap-1.5">
            <Mail className="size-3.5 text-sky-500" />
            {teacher.email}
          </span>
        )}
        {teacher.phone && (
          <span className="flex items-center gap-1.5">
            <Phone className="size-3.5 text-emerald-500" />
            {teacher.phone}
          </span>
        )}
      </div>

      <Button className="w-full" variant="outline" nativeButton={false} render={<Link href="/messages" />}>
        <MessageSquare className="size-4" />
        Send Message
      </Button>
    </Card>
  );
}
