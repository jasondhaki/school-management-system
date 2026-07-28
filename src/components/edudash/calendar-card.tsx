import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar } from "@/components/ui/calendar";

export function CalendarCard() {
  return (
    <Card className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm ring-0">
      <CardHeader className="px-0 pt-0">
        <CardTitle>Calendar</CardTitle>
      </CardHeader>
      <CardContent className="px-0 pb-0">
        <Calendar />
      </CardContent>
    </Card>
  );
}
