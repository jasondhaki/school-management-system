"use client"

import * as React from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

const WEEKDAY_LABELS = ["S", "M", "T", "W", "T", "F", "S"]
const MONTH_LABELS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
]

function buildMonthGrid(year: number, month: number): (Date | null)[] {
  const firstDay = new Date(year, month, 1)
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const leadingBlanks = firstDay.getDay()

  const cells: (Date | null)[] = Array.from({ length: leadingBlanks }, () => null)
  for (let day = 1; day <= daysInMonth; day++) {
    cells.push(new Date(year, month, day))
  }
  while (cells.length % 7 !== 0) {
    cells.push(null)
  }
  return cells
}

function isSameDay(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
}

function Calendar({
  className,
  markedDates = [],
}: {
  className?: string
  markedDates?: Date[]
}) {
  const today = React.useMemo(() => new Date(), [])
  const [viewDate, setViewDate] = React.useState(() => new Date(today.getFullYear(), today.getMonth(), 1))
  const [selected, setSelected] = React.useState<Date>(today)

  const cells = React.useMemo(
    () => buildMonthGrid(viewDate.getFullYear(), viewDate.getMonth()),
    [viewDate]
  )

  return (
    <div data-slot="calendar" className={cn("flex w-full flex-col gap-3", className)}>
      <div className="flex items-center justify-between px-1">
        <span className="text-sm font-medium">
          {MONTH_LABELS[viewDate.getMonth()]} {viewDate.getFullYear()}
        </span>
        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label="Previous month"
            onClick={() => setViewDate((d) => new Date(d.getFullYear(), d.getMonth() - 1, 1))}
          >
            <ChevronLeft />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label="Next month"
            onClick={() => setViewDate((d) => new Date(d.getFullYear(), d.getMonth() + 1, 1))}
          >
            <ChevronRight />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-y-1 text-center">
        {WEEKDAY_LABELS.map((label, i) => (
          <span key={i} className="text-xs font-medium text-muted-foreground">
            {label}
          </span>
        ))}
        {cells.map((date, i) => {
          if (!date) return <span key={i} />
          const isToday = isSameDay(date, today)
          const isSelected = isSameDay(date, selected)
          const isMarked = markedDates.some((m) => isSameDay(m, date))

          return (
            <button
              key={i}
              type="button"
              onClick={() => setSelected(date)}
              className={cn(
                "relative mx-auto flex size-8 items-center justify-center rounded-full text-sm transition-colors hover:bg-muted",
                isSelected && "bg-[#00a896] text-white hover:bg-[#00a896]",
                !isSelected && isToday && "font-semibold text-[#00a896]"
              )}
            >
              {date.getDate()}
              {isMarked && !isSelected && (
                <span className="absolute bottom-1 size-1 rounded-full bg-[#ff7043]" />
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export { Calendar }
