"use client";
import {
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  format,
  isToday,
} from "date-fns";
import { ChoreChip } from "./ChoreChip";
import { getOccurrencesInRange } from "@/lib/recurrence";
import type { Chore, Member, Completion } from "@/lib/types";

const HOURS = Array.from({ length: 15 }, (_, i) => i + 7); // 7 AM - 9 PM

interface WeekViewProps {
  currentDate: Date;
  chores: Chore[];
  members: Member[];
  completions: Completion[];
  onChoreClick: (chore: Chore, date: string) => void;
}

export function WeekView({
  currentDate,
  chores,
  members,
  completions,
  onChoreClick,
}: WeekViewProps) {
  const weekStart = startOfWeek(currentDate, { weekStartsOn: 0 });
  const weekEnd = endOfWeek(currentDate, { weekStartsOn: 0 });
  const days = eachDayOfInterval({ start: weekStart, end: weekEnd });

  // Build maps
  const allDayByDay = new Map<string, Chore[]>();
  const timedByDayHour = new Map<string, Chore[]>(); // key: "dateStr-hour"

  chores.forEach((chore) => {
    const occurrences = getOccurrencesInRange(chore, weekStart, weekEnd);
    occurrences.forEach((dateStr) => {
      if (chore.time) {
        const hour = parseInt(chore.time.split(":")[0], 10);
        const key = `${dateStr}-${hour}`;
        if (!timedByDayHour.has(key)) timedByDayHour.set(key, []);
        timedByDayHour.get(key)!.push(chore);
      } else {
        if (!allDayByDay.has(dateStr)) allDayByDay.set(dateStr, []);
        allDayByDay.get(dateStr)!.push(chore);
      }
    });
  });

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Day header row */}
      <div className="grid grid-cols-[4rem_1fr] border-b">
        <div className="text-xs text-muted-foreground p-2 text-center">Time</div>
        <div className="grid grid-cols-7">
          {days.map((day) => (
            <div
              key={day.toISOString()}
              className={`text-center py-2 border-l ${isToday(day) ? "bg-violet-50" : ""}`}
            >
              <div className={`text-[11px] font-bold uppercase tracking-wide ${isToday(day) ? "text-violet-600" : "text-muted-foreground"}`}>
                {format(day, "EEE")}
              </div>
              <div
                className={`text-sm font-bold mx-auto w-7 h-7 flex items-center justify-center rounded-full ${
                  isToday(day) ? "bg-violet-600 text-white shadow-sm" : ""
                }`}
              >
                {format(day, "d")}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* All-day row */}
      <div className="grid grid-cols-[4rem_1fr] border-b min-h-[2.5rem]">
        <div className="text-xs text-muted-foreground p-1 text-center flex items-center justify-center">
          All day
        </div>
        <div className="grid grid-cols-7 divide-x">
          {days.map((day) => {
            const dateStr = format(day, "yyyy-MM-dd");
            const dayChores = allDayByDay.get(dateStr) || [];
            return (
              <div key={dateStr} className="p-0.5 flex flex-col gap-0.5">
                {dayChores.map((chore) => {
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
              </div>
            );
          })}
        </div>
      </div>

      {/* Time grid */}
      <div className="flex-1 overflow-y-auto">
        {HOURS.map((hour) => (
          <div key={hour} className="grid grid-cols-[4rem_1fr] border-b min-h-[3rem]">
            <div className="text-xs text-muted-foreground p-1 text-right pr-2 pt-1">
              {hour === 12 ? "12 PM" : hour < 12 ? `${hour} AM` : `${hour - 12} PM`}
            </div>
            <div className="grid grid-cols-7 divide-x">
              {days.map((day) => {
                const dateStr = format(day, "yyyy-MM-dd");
                const key = `${dateStr}-${hour}`;
                const hourChores = timedByDayHour.get(key) || [];
                return (
                  <div
                    key={dateStr}
                    className={`p-0.5 flex flex-col gap-0.5 ${
                      isToday(day) ? "bg-violet-50/40" : ""
                    }`}
                  >
                    {hourChores.map((chore) => {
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
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
