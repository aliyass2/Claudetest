"use client";
import { useState, useEffect } from "react";
import { format } from "date-fns";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { CATEGORY_COLORS, PRIORITY_COLORS } from "@/lib/colors";
import type { Chore, Member, ChoreCategory, ChorePriority } from "@/lib/types";

interface ChoreModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (chore: Omit<Chore, "id" | "createdAt">) => void;
  initialChore?: Chore;
  members: Member[];
  defaultDate?: string;
}

const CATEGORIES: ChoreCategory[] = ["Cleaning", "Kitchen", "Maintenance", "Admin", "Other"];
const PRIORITIES: ChorePriority[] = ["High", "Medium", "Low"];

const DEFAULT_FORM = (): Omit<Chore, "id" | "createdAt"> => ({
  title: "",
  description: "",
  category: "Cleaning",
  priority: "Medium",
  assigneeIds: [],
  startDate: format(new Date(), "yyyy-MM-dd"),
  time: "",
  recurrence: { type: "none", interval: 1 },
});

export function ChoreModal({
  open,
  onClose,
  onSave,
  initialChore,
  members,
  defaultDate,
}: ChoreModalProps) {
  const [form, setForm] = useState(DEFAULT_FORM());

  useEffect(() => {
    if (initialChore) {
      setForm({
        title: initialChore.title,
        description: initialChore.description || "",
        category: initialChore.category,
        priority: initialChore.priority,
        assigneeIds: initialChore.assigneeIds,
        startDate: initialChore.startDate,
        time: initialChore.time || "",
        recurrence: initialChore.recurrence,
      });
    } else {
      const base = DEFAULT_FORM();
      if (defaultDate) base.startDate = defaultDate;
      setForm(base);
    }
  }, [initialChore, defaultDate, open]);

  const toggleAssignee = (id: string) => {
    setForm((f) => ({
      ...f,
      assigneeIds: f.assigneeIds.includes(id)
        ? f.assigneeIds.filter((a) => a !== id)
        : [...f.assigneeIds, id],
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    onSave({
      ...form,
      time: form.time || undefined,
      description: form.description || undefined,
    });
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{initialChore ? "Edit Chore" : "Add Chore"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Title */}
          <div className="space-y-1">
            <Label htmlFor="title">Title *</Label>
            <Input
              id="title"
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              placeholder="e.g. Clean kitchen counter"
              required
            />
          </div>

          {/* Description */}
          <div className="space-y-1">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              placeholder="Optional details..."
              rows={2}
            />
          </div>

          {/* Category + Priority */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label>Category</Label>
              <Select
                value={form.category}
                onValueChange={(v) => setForm((f) => ({ ...f, category: v as ChoreCategory }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((c) => (
                    <SelectItem key={c} value={c}>
                      <span className={`inline-flex items-center gap-1.5 px-1.5 py-0.5 rounded text-xs border ${CATEGORY_COLORS[c]}`}>
                        {c}
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label>Priority</Label>
              <Select
                value={form.priority}
                onValueChange={(v) => setForm((f) => ({ ...f, priority: v as ChorePriority }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PRIORITIES.map((p) => (
                    <SelectItem key={p} value={p}>
                      <span className={`inline-flex items-center gap-1.5 px-1.5 py-0.5 rounded text-xs border ${PRIORITY_COLORS[p]}`}>
                        {p}
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Date + Time */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label htmlFor="startDate">Start Date *</Label>
              <Input
                id="startDate"
                type="date"
                value={form.startDate}
                onChange={(e) => setForm((f) => ({ ...f, startDate: e.target.value }))}
                required
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="time">Time (optional)</Label>
              <Input
                id="time"
                type="time"
                value={form.time}
                onChange={(e) => setForm((f) => ({ ...f, time: e.target.value }))}
              />
            </div>
          </div>

          {/* Recurrence */}
          <div className="space-y-1">
            <Label>Recurrence</Label>
            <Select
              value={form.recurrence.type}
              onValueChange={(v) =>
                setForm((f) => ({
                  ...f,
                  recurrence: { type: v as "none" | "daily", interval: 1 },
                }))
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">One-time (no recurrence)</SelectItem>
                <SelectItem value="daily">Daily</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Assignees */}
          <div className="space-y-1">
            <Label>Assignees</Label>
            {members.length === 0 ? (
              <p className="text-sm text-muted-foreground">No team members yet. Add them in the Team tab.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {members.map((m) => {
                  const selected = form.assigneeIds.includes(m.id);
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => toggleAssignee(m.id)}
                      className={`flex items-center gap-1.5 px-2 py-1 rounded-full border text-sm transition-colors ${
                        selected
                          ? "border-primary bg-primary/10 text-primary"
                          : "border-border hover:bg-muted"
                      }`}
                    >
                      <span
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: m.color }}
                      />
                      {m.name}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">{initialChore ? "Update" : "Add Chore"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
