"use client";
import {
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  format,
  isSameMonth,
  isToday,
} from "date-fns";
import { ChoreChip } from "./ChoreChip";
import { getOccurrencesInRange } from "@/lib/recurrence";
import type { Chore, Member, Completion } from "@/lib/types";

interface MonthViewProps {
  currentDate: Date;
  chores: Chore[];
  members: Member[];
  completions: Completion[];
  onChoreClick: (chore: Chore, date: string) => void;
}

export function MonthView({
  currentDate,
  chores,
  members,
  completions,
  onChoreClick,
}: MonthViewProps) {
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const calStart = startOfWeek(monthStart, { weekStartsOn: 0 });
  const calEnd = endOfWeek(monthEnd, { weekStartsOn: 0 });
  const days = eachDayOfInterval({ start: calStart, end: calEnd });

  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  // Build a map: dateString -> Chore[]
  const choresByDay = new Map<string, Chore[]>();
  chores.forEach((chore) => {
    const occurrences = getOccurrencesInRange(chore, calStart, calEnd);
    occurrences.forEach((dateStr) => {
      if (!choresByDay.has(dateStr)) choresByDay.set(dateStr, []);
      choresByDay.get(dateStr)!.push(chore);
    });
  });

  return (
    <div className="flex flex-col h-full">
      {/* Day headers */}
      <div className="grid grid-cols-7 border-b bg-violet-50/60">
        {dayNames.map((d) => (
          <div
            key={d}
            className="text-center text-xs font-bold text-violet-500 py-2 tracking-wide uppercase"
          >
            {d}
          </div>
        ))}
      </div>

      {/* Day cells */}
      <div className="grid grid-cols-7 flex-1 divide-x divide-y border-b border-l">
        {days.map((day) => {
          const dateStr = format(day, "yyyy-MM-dd");
          const dayChores = choresByDay.get(dateStr) || [];
          const isCurrentMonth = isSameMonth(day, currentDate);
          const todayClass = isToday(day);

          return (
            <div
              key={dateStr}
              className={`min-h-[100px] p-1.5 border-t border-r transition-colors ${
                todayClass
                  ? "bg-violet-50/50"
                  : isCurrentMonth
                  ? "bg-white"
                  : "bg-slate-50"
              }`}
            >
              <div
                className={`text-xs font-bold mb-1 w-6 h-6 flex items-center justify-center rounded-full ${
                  todayClass
                    ? "bg-violet-600 text-white shadow-sm"
                    : isCurrentMonth
                    ? "text-foreground"
                    : "text-muted-foreground/40"
                }`}
              >
                {format(day, "d")}
              </div>
              <div className="flex flex-col gap-0.5">
                {dayChores.slice(0, 3).map((chore) => {
                  const completion = completions.find(
                    (c) => c.choreId === chore.id && c.date === dateStr
                  );
                  return (
                    <ChoreChip
                      key={chore.id}
                      chore={chore}
                      date={dateStr}
                      members={members}
                      completion={completion}
                      onClick={() => onChoreClick(chore, dateStr)}
                    />
                  );
                })}
                {dayChores.length > 3 && (
                  <span className="text-[10px] text-violet-500 font-semibold pl-1 cursor-pointer hover:text-violet-700">
                    +{dayChores.length - 3} more
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
