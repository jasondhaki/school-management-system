import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { initials } from "@/lib/format";
import type { LeaderboardEntry } from "@/lib/actions/dashboard";

const RANK_ACCENT = ["text-[#ff7043]", "text-[#29b6f6]", "text-[#ab47bc]", "text-slate-400", "text-slate-400"];

export function LeaderboardCard({ title, entries }: { title: string; entries: LeaderboardEntry[] }) {
  return (
    <Card className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm ring-0">
      <CardHeader className="px-0 pt-0">
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <ul className="flex flex-col gap-3">
        {entries.map((entry, i) => (
          <li key={entry.id} className="flex items-center gap-3">
            <span className={`w-4 text-sm font-semibold ${RANK_ACCENT[i] ?? "text-slate-400"}`}>{i + 1}</span>
            <Avatar size="sm">
              <AvatarFallback>{initials(entry.name)}</AvatarFallback>
            </Avatar>
            <div className="flex flex-1 flex-col">
              <span className="text-sm font-medium text-slate-800">{entry.name}</span>
              <span className="text-xs text-slate-500">{entry.subtitle}</span>
            </div>
            <Badge variant="success">{entry.badgeLabel}</Badge>
          </li>
        ))}
      </ul>
    </Card>
  );
}
