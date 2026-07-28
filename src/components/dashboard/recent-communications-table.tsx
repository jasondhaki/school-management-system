import { MessageSquare } from "lucide-react";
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
import { formatDateTime } from "@/lib/format";
import type { RecentCommunication } from "@/lib/actions/parents-tab";

export function RecentCommunicationsTable({
  communications,
}: {
  communications: RecentCommunication[];
}) {
  if (communications.length === 0) {
    return <EmptyState icon={MessageSquare} title="No messages yet" />;
  }

  return (
    <div className="overflow-hidden rounded-xl ring-1 ring-slate-100">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Sender</TableHead>
            <TableHead>Subject / Preview</TableHead>
            <TableHead>Date</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {communications.map((message) => (
            <TableRow key={message.id}>
              <TableCell className="font-medium">{message.sender}</TableCell>
              <TableCell className="max-w-xs truncate text-slate-600">{message.preview}</TableCell>
              <TableCell className="text-slate-500">{formatDateTime(message.date)}</TableCell>
              <TableCell>
                <Badge variant={message.status === "unread" ? "warning" : "outline"} className="capitalize">
                  {message.status}
                </Badge>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
