"use client";
import { useState } from "react";
import { format, parseISO } from "date-fns";
import { Plus, Edit2, Trash2, CheckCircle2, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { CATEGORY_COLORS, PRIORITY_COLORS, CATEGORY_HEX } from "@/lib/colors";
import type { Chore, Member, Completion, ChoreCategory } from "@/lib/types";

interface ChoresPageProps {
  chores: Chore[];
  members: Member[];
  completions: Completion[];
  onAdd: () => void;
  onEdit: (chore: Chore) => void;
  onDelete: (id: string) => void;
}

export function ChoresPage({
  chores,
  members,
  completions,
  onAdd,
  onEdit,
  onDelete,
}: ChoresPageProps) {
  const [filterCategory, setFilterCategory] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filtered = chores
    .filter((c) => filterCategory === "all" || c.category === filterCategory)
    .filter((c) => c.title.toLowerCase().includes(search.toLowerCase()));

  const getAssignees = (chore: Chore) =>
    members.filter((m) => chore.assigneeIds.includes(m.id));

  const getTotalCompletions = (choreId: string) =>
    completions.filter((c) => c.choreId === choreId).length;

  return (
    <div>
      {/* Page header */}
      <div className="flex items-center justify-between px-6 py-4 border-b">
        <div>
          <h2 className="text-base font-bold">All Chores</h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            {filtered.length} of {chores.length} task{chores.length !== 1 ? "s" : ""}
          </p>
        </div>
        <Button onClick={onAdd} size="sm" className="rounded-full px-4 font-semibold shadow-sm">
          <Plus className="w-4 h-4 mr-1.5" />
          Add Chore
        </Button>
      </div>

      {/* Filter toolbar */}
      <div className="flex items-center gap-2 px-6 py-2.5 border-b bg-muted/20">
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground pointer-events-none" />
          <Input
            placeholder="Search tasks..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-8 h-8 w-52 text-sm bg-white"
          />
        </div>
        <Select value={filterCategory} onValueChange={setFilterCategory}>
          <SelectTrigger className="w-40 h-8 text-sm bg-white">
            <SelectValue placeholder="All categories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All categories</SelectItem>
            {(["Cleaning", "Kitchen", "Maintenance", "Admin", "Other"] as ChoreCategory[]).map(
              (c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              )
            )}
          </SelectContent>
        </Select>
        {(filterCategory !== "all" || search) && (
          <Button
            variant="ghost"
            size="sm"
            className="h-8 text-xs text-muted-foreground hover:text-foreground px-3"
            onClick={() => {
              setFilterCategory("all");
              setSearch("");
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
            <CheckCircle2 className="w-7 h-7 text-muted-foreground/50" />
          </div>
          <p className="font-semibold text-muted-foreground">
            {chores.length === 0 ? "No chores yet" : "No chores match your filters"}
          </p>
          <p className="text-sm text-muted-foreground/60 mt-1">
            {chores.length === 0
              ? "Create your first chore to get started"
              : "Try adjusting your search or filters"}
          </p>
          {chores.length === 0 && (
            <Button className="mt-4 rounded-full font-semibold" size="sm" onClick={onAdd}>
              Add First Chore
            </Button>
          )}
        </div>
      ) : (
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-muted/20">
              <th className="text-left pl-5 pr-4 py-2.5 font-semibold text-[11px] text-muted-foreground uppercase tracking-wider">
                Task
              </th>
              <th className="text-left px-4 py-2.5 font-semibold text-[11px] text-muted-foreground uppercase tracking-wider">
                Priority
              </th>
              <th className="text-left px-4 py-2.5 font-semibold text-[11px] text-muted-foreground uppercase tracking-wider">
                Schedule
              </th>
              <th className="text-left px-4 py-2.5 font-semibold text-[11px] text-muted-foreground uppercase tracking-wider">
                Start Date
              </th>
              <th className="text-left px-4 py-2.5 font-semibold text-[11px] text-muted-foreground uppercase tracking-wider">
                Assignees
              </th>
              <th className="text-left px-4 py-2.5 font-semibold text-[11px] text-muted-foreground uppercase tracking-wider">
                Done
              </th>
              <th className="px-4 py-2.5" />
            </tr>
          </thead>
          <tbody className="divide-y">
            {filtered.map((chore) => {
              const assignees = getAssignees(chore);
              const doneCount = getTotalCompletions(chore.id);
              return (
                <tr
                  key={chore.id}
                  className="hover:bg-violet-50/40 transition-colors group"
                >
                  <td className="pl-3 pr-4 py-3">
                    <div className="flex items-start gap-2.5">
                      <span
                        className="w-2 h-2 rounded-full mt-1.5 shrink-0"
                        style={{ backgroundColor: CATEGORY_HEX[chore.category] }}
                      />
                      <div className="min-w-0">
                        <p className="font-semibold text-foreground leading-snug">
                          {chore.title}
                        </p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span
                            className={`text-[10px] px-1.5 py-0.5 rounded-full border font-medium ${CATEGORY_COLORS[chore.category]}`}
                          >
                            {chore.category}
                          </span>
                          {chore.description && (
                            <span className="text-xs text-muted-foreground truncate max-w-[180px]">
                              {chore.description}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full border font-medium ${PRIORITY_COLORS[chore.priority]}`}
                    >
                      {chore.priority}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {chore.recurrence.type === "none" ? (
                      <span className="text-[11px] px-2 py-0.5 rounded-full bg-muted text-muted-foreground border">
                        One-time
                      </span>
                    ) : (
                      <span className="text-[11px] px-2 py-0.5 rounded-full bg-violet-100 text-violet-700 border border-violet-200 font-medium">
                        Daily
                      </span>
                    )}
                    {chore.time && (
                      <span className="ml-1.5 text-xs text-muted-foreground">
                        @ {chore.time}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap">
                    {format(parseISO(chore.startDate), "MMM d, yyyy")}
                  </td>
                  <td className="px-4 py-3">
                    {assignees.length === 0 ? (
                      <span className="text-xs text-muted-foreground/50">Unassigned</span>
                    ) : (
                      <div className="flex -space-x-1.5">
                        {assignees.map((m) => (
                          <span
                            key={m.id}
                            className="w-6 h-6 rounded-full border-2 border-white flex items-center justify-center text-white text-[10px] font-bold shadow-sm"
                            style={{ backgroundColor: m.color }}
                            title={m.name}
                          >
                            {m.name.charAt(0)}
                          </span>
                        ))}
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`text-sm font-bold ${
                        doneCount > 0 ? "text-emerald-600" : "text-muted-foreground/30"
                      }`}
                    >
                      {doneCount}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 w-7 p-0 hover:bg-violet-100 hover:text-violet-700"
                        onClick={() => onEdit(chore)}
                        title="Edit chore"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </Button>
                      {confirmDeleteId === chore.id ? (
                        <div className="flex gap-1">
                          <Button
                            variant="destructive"
                            size="sm"
                            className="h-7 text-xs px-2"
                            onClick={() => {
                              onDelete(chore.id);
                              setConfirmDeleteId(null);
                            }}
                          >
                            Delete
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 text-xs px-2"
                            onClick={() => setConfirmDeleteId(null)}
                          >
                            Cancel
                          </Button>
                        </div>
                      ) : (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 w-7 p-0 hover:bg-red-100 hover:text-red-600"
                          onClick={() => setConfirmDeleteId(chore.id)}
                          title="Delete chore"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      )}
                    </div>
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
