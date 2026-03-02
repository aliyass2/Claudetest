"use client";
import { CheckCircle2 } from "lucide-react";
import { CATEGORY_COLORS } from "@/lib/colors";
import type { Chore, Member, Completion } from "@/lib/types";

interface ChoreChipProps {
  chore: Chore;
  date: string;
  members: Member[];
  completion?: Completion;
  onClick: () => void;
}

export function ChoreChip({ chore, date, members, completion, onClick }: ChoreChipProps) {
  const assignees = members.filter((m) => chore.assigneeIds.includes(m.id));
  const colorClass = CATEGORY_COLORS[chore.category];
  const isCompleted = !!completion;

  return (
    <button
      onClick={onClick}
      className={`w-full text-left text-xs px-2 py-0.5 rounded-full border truncate flex items-center gap-1 transition-all hover:opacity-85 hover:shadow-sm font-medium ${colorClass} ${
        isCompleted ? "opacity-50 line-through" : ""
      }`}
      title={`${chore.title}${chore.time ? ` at ${chore.time}` : ""}${
        assignees.length ? ` — ${assignees.map((m) => m.name).join(", ")}` : ""
      }`}
    >
      {isCompleted && <CheckCircle2 className="w-3 h-3 shrink-0" />}
      <span className="truncate">{chore.title}</span>
      {assignees.length > 0 && (
        <span className="ml-auto flex gap-0.5 shrink-0">
          {assignees.slice(0, 2).map((m) => (
            <span
              key={m.id}
              className="w-3 h-3 rounded-full border border-white"
              style={{ backgroundColor: m.color }}
              title={m.name}
            />
          ))}
          {assignees.length > 2 && (
            <span className="text-[10px] leading-3">+{assignees.length - 2}</span>
          )}
        </span>
      )}
    </button>
  );
}
