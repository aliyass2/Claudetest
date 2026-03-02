"use client";
import { useState } from "react";
import {
  addMonths,
  subMonths,
  addWeeks,
  subWeeks,
  format,
  startOfToday,
} from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MonthView } from "./MonthView";
import { WeekView } from "./WeekView";
import type { Chore, Member, Completion } from "@/lib/types";

type CalendarMode = "month" | "week";

interface CalendarViewProps {
  chores: Chore[];
  members: Member[];
  completions: Completion[];
  onChoreClick: (chore: Chore, date: string) => void;
}

export function CalendarView({
  chores,
  members,
  completions,
  onChoreClick,
}: CalendarViewProps) {
  const [mode, setMode] = useState<CalendarMode>("month");
  const [currentDate, setCurrentDate] = useState<Date>(startOfToday());

  const goNext = () =>
    setCurrentDate((d) => (mode === "month" ? addMonths(d, 1) : addWeeks(d, 1)));
  const goPrev = () =>
    setCurrentDate((d) => (mode === "month" ? subMonths(d, 1) : subWeeks(d, 1)));
  const goToday = () => setCurrentDate(startOfToday());

  const title =
    mode === "month"
      ? format(currentDate, "MMMM yyyy")
      : `Week of ${format(currentDate, "MMM d, yyyy")}`;

  return (
    <div className="flex flex-col h-full">
      {/* Calendar toolbar */}
      <div className="flex items-center justify-between px-4 py-3 border-b bg-white">
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={goPrev} className="h-7 w-7 p-0 rounded-full hover:bg-violet-50 hover:text-violet-700">
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={goNext} className="h-7 w-7 p-0 rounded-full hover:bg-violet-50 hover:text-violet-700">
            <ChevronRight className="w-4 h-4" />
          </Button>
          <Button variant="outline" size="sm" onClick={goToday} className="h-7 text-xs rounded-full px-3 border-violet-200 text-violet-700 hover:bg-violet-50">
            Today
          </Button>
          <h2 className="text-base font-bold ml-1 text-foreground">{title}</h2>
        </div>
        <div className="flex bg-muted rounded-full p-0.5 gap-0.5">
          <button
            className={`px-4 py-1 text-sm rounded-full transition-all font-medium ${
              mode === "month"
                ? "bg-white text-violet-700 shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
            onClick={() => setMode("month")}
          >
            Month
          </button>
          <button
            className={`px-4 py-1 text-sm rounded-full transition-all font-medium ${
              mode === "week"
                ? "bg-white text-violet-700 shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
            onClick={() => setMode("week")}
          >
            Week
          </button>
        </div>
      </div>

      {/* Calendar body */}
      <div className="flex-1 overflow-hidden">
        {mode === "month" ? (
          <MonthView
            currentDate={currentDate}
            chores={chores}
            members={members}
            completions={completions}
            onChoreClick={onChoreClick}
          />
        ) : (
          <WeekView
            currentDate={currentDate}
            chores={chores}
            members={members}
            completions={completions}
            onChoreClick={onChoreClick}
          />
        )}
      </div>
    </div>
  );
}
