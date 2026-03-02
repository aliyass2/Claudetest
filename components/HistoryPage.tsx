"use client";
import { useState } from "react";
import { format, parseISO } from "date-fns";
import { Trash2, History as HistoryIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CATEGORY_COLORS, CATEGORY_HEX } from "@/lib/colors";
import type { Completion, Chore, Member } from "@/lib/types";

interface HistoryPageProps {
  completions: Completion[];
  chores: Chore[];
  members: Member[];
  onDelete: (id: string) => void;
}

export function HistoryPage({ completions, chores, members, onDelete }: HistoryPageProps) {
  const [filterChore, setFilterChore] = useState<string>("all");
  const [filterMember, setFilterMember] = useState<string>("all");

  const filtered = completions
    .filter((c) => filterChore === "all" || c.choreId === filterChore)
    .filter((c) => filterMember === "all" || c.completedBy === filterMember)
    .sort((a, b) => b.completedAt.localeCompare(a.completedAt));

  return (
    <div>
      {/* Page header */}
      <div className="flex items-center justify-between px-6 py-4 border-b">
        <div>
          <h2 className="text-base font-bold">Completion History</h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            {filtered.length} record{filtered.length !== 1 ? "s" : ""}
          </p>
        </div>
      </div>

      {/* Filter toolbar */}
      <div className="flex items-center gap-2 px-6 py-2.5 border-b bg-muted/20">
        <Select value={filterChore} onValueChange={setFilterChore}>
          <SelectTrigger className="w-52 h-8 text-sm bg-white">
            <SelectValue placeholder="All chores" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All chores</SelectItem>
            {chores.map((c) => (
              <SelectItem key={c.id} value={c.id}>
                {c.title}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={filterMember} onValueChange={setFilterMember}>
          <SelectTrigger className="w-44 h-8 text-sm bg-white">
            <SelectValue placeholder="All members" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All members</SelectItem>
            {members.map((m) => (
              <SelectItem key={m.id} value={m.id}>
                {m.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {(filterChore !== "all" || filterMember !== "all") && (
          <Button
            variant="ghost"
            size="sm"
            className="h-8 text-xs text-muted-foreground hover:text-foreground px-3"
            onClick={() => {
              setFilterChore("all");
              setFilterMember("all");
            }}
          >
            Clear
          </Button>
        )}
      </div>

      {/* Content */}
      {filtered.length === 0 ? (
        <div className="text-center py-16 px-6">
          <div className="w-14 h-14 rounded-2xl bg-muted/40 flex items-center justify-center mx-auto mb-3">
            <HistoryIcon className="w-7 h-7 text-muted-foreground/50" />
          </div>
          <p className="font-semibold text-muted-foreground">
            {completions.length === 0 ? "No completions yet" : "No completions match your filters"}
          </p>
          <p className="text-sm text-muted-foreground/60 mt-1">
            {completions.length === 0
              ? "Mark chores as complete to see them here"
              : "Try adjusting your filters"}
          </p>
        </div>
      ) : (
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-muted/20">
              <th className="text-left pl-5 pr-4 py-2.5 font-semibold text-[11px] text-muted-foreground uppercase tracking-wider">
                Chore
              </th>
              <th className="text-left px-4 py-2.5 font-semibold text-[11px] text-muted-foreground uppercase tracking-wider">
                Date
              </th>
              <th className="text-left px-4 py-2.5 font-semibold text-[11px] text-muted-foreground uppercase tracking-wider">
                Completed By
              </th>
              <th className="text-left px-4 py-2.5 font-semibold text-[11px] text-muted-foreground uppercase tracking-wider">
                Time
              </th>
              <th className="text-left px-4 py-2.5 font-semibold text-[11px] text-muted-foreground uppercase tracking-wider">
                Note
              </th>
              <th className="px-4 py-2.5" />
            </tr>
          </thead>
          <tbody className="divide-y">
            {filtered.map((completion) => {
              const chore = chores.find((c) => c.id === completion.choreId);
              const member = members.find((m) => m.id === completion.completedBy);
              return (
                <tr
                  key={completion.id}
                  className="hover:bg-violet-50/30 transition-colors group"
                >
                  <td className="pl-3 pr-4 py-3">
                    <div className="flex items-start gap-2.5">
                      {chore ? (
                        <span
                          className="w-2 h-2 rounded-full mt-1.5 shrink-0"
                          style={{ backgroundColor: CATEGORY_HEX[chore.category] }}
                        />
                      ) : (
                        <span className="w-2 h-2 rounded-full mt-1.5 shrink-0 bg-muted-foreground/30" />
                      )}
                      <div className="min-w-0">
                        <p className="font-semibold text-sm leading-snug">
                          {chore?.title ?? (
                            <span className="text-muted-foreground italic font-normal">
                              Deleted chore
                            </span>
                          )}
                        </p>
                        {chore && (
                          <span
                            className={`text-[10px] px-1.5 py-0.5 rounded-full border font-medium ${CATEGORY_COLORS[chore.category]}`}
                          >
                            {chore.category}
                          </span>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm text-muted-foreground whitespace-nowrap">
                    {format(parseISO(completion.date), "MMM d, yyyy")}
                  </td>
                  <td className="px-4 py-3">
                    {member ? (
                      <span className="flex items-center gap-2">
                        <span
                          className="w-6 h-6 rounded-full border-2 border-white shadow-sm flex items-center justify-center text-white text-[10px] font-bold shrink-0"
                          style={{ backgroundColor: member.color }}
                        >
                          {member.name.charAt(0)}
                        </span>
                        <span className="text-sm font-medium">{member.name}</span>
                      </span>
                    ) : (
                      <span className="text-sm text-muted-foreground italic">Unknown</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap">
                    {format(parseISO(completion.completedAt), "MMM d, HH:mm")}
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground italic max-w-xs truncate">
                    {completion.note ?? (
                      <span className="not-italic text-muted-foreground/30">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 w-7 p-0 text-muted-foreground hover:text-red-600 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={() => onDelete(completion.id)}
                      title="Remove completion"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
}
