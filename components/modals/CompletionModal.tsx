"use client";
import { useState } from "react";
import { format, parseISO } from "date-fns";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Trash2 } from "lucide-react";
import { CATEGORY_COLORS, PRIORITY_COLORS } from "@/lib/colors";
import type { Chore, Member, Completion } from "@/lib/types";

interface CompletionModalProps {
  open: boolean;
  onClose: () => void;
  chore: Chore | null;
  date: string | null;
  members: Member[];
  existingCompletion?: Completion;
  onComplete: (choreId: string, date: string, memberId: string, note?: string) => void;
  onUncomplete: (completionId: string) => void;
  onEdit: (chore: Chore) => void;
  onDelete: (choreId: string) => void;
}

export function CompletionModal({
  open,
  onClose,
  chore,
  date,
  members,
  existingCompletion,
  onComplete,
  onUncomplete,
  onEdit,
  onDelete,
}: CompletionModalProps) {
  const [selectedMemberId, setSelectedMemberId] = useState<string>("");
  const [note, setNote] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (!chore || !date) return null;

  const assignees = members.filter((m) => chore.assigneeIds.includes(m.id));
  const isCompleted = !!existingCompletion;
  const completedByMember = isCompleted
    ? members.find((m) => m.id === existingCompletion!.completedBy)
    : null;

  const handleComplete = () => {
    if (!selectedMemberId) return;
    onComplete(chore.id, date, selectedMemberId, note || undefined);
    setSelectedMemberId("");
    setNote("");
    onClose();
  };

  const handleUncomplete = () => {
    if (existingCompletion) {
      onUncomplete(existingCompletion.id);
      onClose();
    }
  };

  const handleDelete = () => {
    onDelete(chore.id);
    setConfirmDelete(false);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {isCompleted && <CheckCircle2 className="w-5 h-5 text-green-500" />}
            {chore.title}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-3">
          {/* Meta badges */}
          <div className="flex flex-wrap gap-2">
            <span className={`text-xs px-2 py-0.5 rounded border ${CATEGORY_COLORS[chore.category]}`}>
              {chore.category}
            </span>
            <span className={`text-xs px-2 py-0.5 rounded border ${PRIORITY_COLORS[chore.priority]}`}>
              {chore.priority}
            </span>
            {chore.recurrence.type !== "none" && (
              <span className="text-xs px-2 py-0.5 rounded border bg-muted text-muted-foreground">
                Daily
              </span>
            )}
          </div>

          {/* Date */}
          <p className="text-sm text-muted-foreground">
            {format(parseISO(date), "EEEE, MMMM d, yyyy")}
            {chore.time && ` at ${chore.time}`}
          </p>

          {/* Description */}
          {chore.description && (
            <p className="text-sm text-muted-foreground bg-muted/50 rounded p-2">
              {chore.description}
            </p>
          )}

          {/* Assignees */}
          {assignees.length > 0 && (
            <div>
              <p className="text-xs font-medium text-muted-foreground mb-1">Assigned to</p>
              <div className="flex flex-wrap gap-1.5">
                {assignees.map((m) => (
                  <span
                    key={m.id}
                    className="flex items-center gap-1 text-xs px-2 py-0.5 rounded-full border"
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: m.color }}
                    />
                    {m.name}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Completion status */}
          {isCompleted ? (
            <div className="bg-green-50 border border-green-200 rounded-md p-3 text-sm">
              <p className="font-medium text-green-700">
                Completed by {completedByMember?.name ?? "Unknown"}
              </p>
              <p className="text-green-600 text-xs mt-0.5">
                {format(parseISO(existingCompletion!.completedAt), "MMM d, yyyy HH:mm")}
              </p>
              {existingCompletion!.note && (
                <p className="text-green-600 text-xs mt-1 italic">"{existingCompletion!.note}"</p>
              )}
            </div>
          ) : (
            <div className="space-y-2 border-t pt-3">
              <Label>Mark as completed by</Label>
              <div className="flex flex-wrap gap-2">
                {members.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No team members. Add them in the Team tab.</p>
                ) : (
                  members.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setSelectedMemberId(m.id)}
                      className={`flex items-center gap-1.5 px-2 py-1 rounded-full border text-sm transition-colors ${
                        selectedMemberId === m.id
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
                  ))
                )}
              </div>
              <div>
                <Label htmlFor="note">Note (optional)</Label>
                <Textarea
                  id="note"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Any notes about completion..."
                  rows={2}
                  className="mt-1"
                />
              </div>
            </div>
          )}

          {/* Delete confirmation */}
          {confirmDelete && (
            <div className="bg-destructive/10 border border-destructive/20 rounded-md p-3 text-sm">
              <p className="font-medium text-destructive mb-2">
                Delete this chore and all its occurrences?
              </p>
              <div className="flex gap-2">
                <Button size="sm" variant="destructive" onClick={handleDelete}>
                  Delete
                </Button>
                <Button size="sm" variant="outline" onClick={() => setConfirmDelete(false)}>
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </div>

        <DialogFooter className="flex-wrap gap-2">
          <div className="flex gap-2 mr-auto">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                onEdit(chore);
                onClose();
              }}
            >
              Edit
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="text-destructive hover:text-destructive"
              onClick={() => setConfirmDelete(true)}
            >
              <Trash2 className="w-4 h-4 mr-1" />
              Delete
            </Button>
          </div>
          {isCompleted ? (
            <Button variant="outline" size="sm" onClick={handleUncomplete}>
              Mark Incomplete
            </Button>
          ) : (
            <Button
              size="sm"
              disabled={!selectedMemberId}
              onClick={handleComplete}
            >
              <CheckCircle2 className="w-4 h-4 mr-1" />
              Mark Complete
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
