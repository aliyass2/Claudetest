"use client";
import { useState } from "react";
import { format, parseISO } from "date-fns";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Trash2 } from "lucide-react";
import type { Completion, Chore, Member } from "@/lib/types";

interface HistoryDrawerProps {
  open: boolean;
  onClose: () => void;
  completions: Completion[];
  chores: Chore[];
  members: Member[];
  onDelete: (id: string) => void;
}

export function HistoryDrawer({
  open,
  onClose,
  completions,
  chores,
  members,
  onDelete,
}: HistoryDrawerProps) {
  const [filterChore, setFilterChore] = useState<string>("all");
  const [filterMember, setFilterMember] = useState<string>("all");

  const filtered = completions
    .filter((c) => filterChore === "all" || c.choreId === filterChore)
    .filter((c) => filterMember === "all" || c.completedBy === filterMember)
    .sort((a, b) => b.completedAt.localeCompare(a.completedAt));

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-2xl max-h-[85vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Completion History</DialogTitle>
        </DialogHeader>

        {/* Filters */}
        <div className="flex gap-3 pb-3 border-b">
          <Select value={filterChore} onValueChange={setFilterChore}>
            <SelectTrigger className="w-48">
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
            <SelectTrigger className="w-48">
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
              onClick={() => {
                setFilterChore("all");
                setFilterMember("all");
              }}
            >
              Clear
            </Button>
          )}
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto space-y-2">
          {filtered.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">
              No completions found.
            </p>
          ) : (
            filtered.map((completion) => {
              const chore = chores.find((c) => c.id === completion.choreId);
              const member = members.find((m) => m.id === completion.completedBy);
              return (
                <div
                  key={completion.id}
                  className="flex items-start gap-3 p-3 rounded-md border hover:bg-muted/50"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-sm truncate">
                        {chore?.title ?? "Deleted chore"}
                      </span>
                      {chore && (
                        <span className="text-xs text-muted-foreground shrink-0">
                          {chore.category}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 mt-0.5">
                      {member && (
                        <span className="flex items-center gap-1 text-xs text-muted-foreground">
                          <span
                            className="w-2 h-2 rounded-full"
                            style={{ backgroundColor: member.color }}
                          />
                          {member.name}
                        </span>
                      )}
                      <span className="text-xs text-muted-foreground">
                        {format(parseISO(completion.date), "MMM d, yyyy")}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        completed at {format(parseISO(completion.completedAt), "HH:mm")}
                      </span>
                    </div>
                    {completion.note && (
                      <p className="text-xs text-muted-foreground mt-0.5 italic">
                        "{completion.note}"
                      </p>
                    )}
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-muted-foreground hover:text-destructive"
                    onClick={() => onDelete(completion.id)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              );
            })
          )}
        </div>

        <div className="pt-2 border-t text-xs text-muted-foreground">
          {filtered.length} completion{filtered.length !== 1 ? "s" : ""} shown
        </div>
      </DialogContent>
    </Dialog>
  );
}
