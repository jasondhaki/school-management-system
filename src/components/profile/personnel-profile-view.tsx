"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowLeft, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DetailItem } from "@/components/profile/detail-item";
import { PersonnelFormDialog } from "@/components/dashboard/personnel-form-dialog";
import { DeleteAlertDialog } from "@/components/dashboard/delete-alert-dialog";
import { deletePersonnel } from "@/lib/actions/personnel";
import { formatDate, initials } from "@/lib/format";
import type { Personnel } from "@/lib/supabase/types";

export function PersonnelProfileView({ person }: { person: Personnel }) {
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
            <AvatarFallback>{initials(person.name)}</AvatarFallback>
          </Avatar>
          <div>
            <h1 className="font-heading text-2xl font-semibold tracking-tight">
              {person.name}
            </h1>
            <div className="mt-1 flex items-center gap-2">
              <Badge variant="secondary">{person.department}</Badge>
              <span className="text-sm text-muted-foreground">{person.role}</span>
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
          <TabsTrigger value="contact">Contact</TabsTrigger>
          <TabsTrigger value="employment">Employment</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-4">
          <Card>
            <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <DetailItem label="Full Name" value={person.name} />
              <DetailItem label="Role" value={person.role} />
              <DetailItem label="Department" value={person.department} />
              <DetailItem label="Email" value={person.email} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="contact" className="mt-4">
          <Card>
            <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <DetailItem label="Email" value={person.email} />
              <DetailItem label="Phone" value={person.phone} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="employment" className="mt-4">
          <Card>
            <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <DetailItem label="Role" value={person.role} />
              <DetailItem label="Department" value={person.department} />
              <DetailItem label="Hire Date" value={formatDate(person.hire_date)} />
              <DetailItem
                label="Qualifications"
                value={person.qualifications}
                className="sm:col-span-2"
              />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <PersonnelFormDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        person={person}
        onSaved={() => {
          toast.success("Personnel updated");
          router.refresh();
        }}
      />

      <DeleteAlertDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        entityLabel={person.name}
        onConfirm={() => deletePersonnel(person.id)}
        onDeleted={() => {
          toast.success("Personnel deleted");
          router.push("/");
        }}
      />
    </div>
  );
}
