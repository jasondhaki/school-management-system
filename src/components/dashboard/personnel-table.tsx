"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { MoreHorizontal, Plus, Search, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { PersonnelFormDialog } from "@/components/dashboard/personnel-form-dialog";
import { DeleteAlertDialog } from "@/components/dashboard/delete-alert-dialog";
import { deletePersonnel } from "@/lib/actions/personnel";
import type { Personnel } from "@/lib/supabase/types";

export function PersonnelTable({ personnel }: { personnel: Personnel[] }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Personnel | undefined>(undefined);
  const [deleting, setDeleting] = useState<Personnel | undefined>(undefined);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return personnel;
    return personnel.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.role.toLowerCase().includes(q) ||
        p.department.toLowerCase().includes(q)
    );
  }, [personnel, query]);

  function refresh() {
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search personnel..."
            className="pl-8"
          />
        </div>
        <Button
          onClick={() => {
            setEditing(undefined);
            setFormOpen(true);
          }}
        >
          <Plus className="size-4" />
          Register Personnel
        </Button>
      </div>

      <div className="overflow-hidden rounded-xl ring-1 ring-foreground/10">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Department</TableHead>
              <TableHead className="w-10" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="h-auto p-0">
                  {personnel.length === 0 ? (
                    <EmptyState
                      icon={Users}
                      title="No personnel registered yet"
                      description="Register your first staff member to get started."
                      action={{
                        label: "Register Personnel",
                        onClick: () => {
                          setEditing(undefined);
                          setFormOpen(true);
                        },
                      }}
                    />
                  ) : (
                    <EmptyState icon={Search} title="No personnel match your search" />
                  )}
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((person) => (
                <TableRow
                  key={person.id}
                  className="cursor-pointer"
                  onClick={() =>
                    router.push(
                      person.role === "Teacher" ? `/teachers/${person.id}` : `/personnel/${person.id}`
                    )
                  }
                >
                  <TableCell className="font-medium">{person.name}</TableCell>
                  <TableCell>{person.role}</TableCell>
                  <TableCell>
                    <Badge variant="secondary">{person.department}</Badge>
                  </TableCell>
                  <TableCell onClick={(e) => e.stopPropagation()}>
                    <DropdownMenu>
                      <DropdownMenuTrigger
                        render={
                          <Button variant="ghost" size="icon-sm" aria-label={`Actions for ${person.name}`} />
                        }
                      >
                        <MoreHorizontal className="size-4" />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          onClick={() => {
                            setEditing(person);
                            setFormOpen(true);
                          }}
                        >
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          variant="destructive"
                          onClick={() => setDeleting(person)}
                        >
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <PersonnelFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        person={editing}
        onSaved={() => {
          toast.success(editing ? "Personnel updated" : "Personnel registered");
          refresh();
        }}
      />

      <DeleteAlertDialog
        open={Boolean(deleting)}
        onOpenChange={(next) => !next && setDeleting(undefined)}
        entityLabel={deleting?.name ?? "this staff member"}
        onConfirm={() => deletePersonnel(deleting!.id)}
        onDeleted={() => {
          toast.success("Personnel deleted");
          refresh();
        }}
      />
    </div>
  );
}
