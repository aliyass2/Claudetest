"use client";
import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Trash2, UserPlus } from "lucide-react";
import { MEMBER_PALETTE } from "@/lib/colors";
import type { Member, Chore } from "@/lib/types";

interface TeamModalProps {
  open: boolean;
  onClose: () => void;
  members: Member[];
  chores: Chore[];
  onAddMember: (name: string) => void;
  onDeleteMember: (id: string) => void;
  onUpdateMember: (id: string, updates: { color?: string; name?: string }) => void;
}

export function TeamModal({
  open,
  onClose,
  members,
  chores,
  onAddMember,
  onDeleteMember,
  onUpdateMember,
}: TeamModalProps) {
  const [newName, setNewName] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (newName.trim()) {
      onAddMember(newName.trim());
      setNewName("");
    }
  };

  const handleDelete = (id: string) => {
    const hasChores = chores.some((c) => c.assigneeIds.includes(id));
    if (hasChores) {
      setConfirmDeleteId(id);
    } else {
      onDeleteMember(id);
    }
  };

  const confirmDelete = () => {
    if (confirmDeleteId) {
      onDeleteMember(confirmDeleteId);
      setConfirmDeleteId(null);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Manage Team</DialogTitle>
        </DialogHeader>

        {/* Confirmation dialog for members with chores */}
        {confirmDeleteId && (
          <div className="bg-destructive/10 border border-destructive/20 rounded-md p-3 text-sm">
            <p className="font-medium text-destructive mb-2">
              This member has assigned chores. Removing them will leave those chores unassigned.
            </p>
            <div className="flex gap-2">
              <Button size="sm" variant="destructive" onClick={confirmDelete}>
                Remove Anyway
              </Button>
              <Button size="sm" variant="outline" onClick={() => setConfirmDeleteId(null)}>
                Cancel
              </Button>
            </div>
          </div>
        )}

        {/* Member list */}
        <div className="space-y-2 max-h-64 overflow-y-auto">
          {members.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-4">
              No team members yet.
            </p>
          )}
          {members.map((member) => (
            <div
              key={member.id}
              className="flex items-center gap-3 p-2 rounded-md border hover:bg-muted/50"
            >
              {/* Color swatch selector */}
              <div className="relative group">
                <span
                  className="w-8 h-8 rounded-full border-2 border-white shadow cursor-pointer block"
                  style={{ backgroundColor: member.color }}
                  title="Click to change color"
                />
                <div className="absolute top-9 left-0 z-10 hidden group-hover:flex flex-wrap gap-1 bg-popover border rounded-md shadow-lg p-2 w-32">
                  {MEMBER_PALETTE.map((color) => (
                    <button
                      key={color}
                      className="w-5 h-5 rounded-full border border-white hover:scale-110 transition-transform"
                      style={{ backgroundColor: color }}
                      onClick={() => onUpdateMember(member.id, { color })}
                    />
                  ))}
                </div>
              </div>
              <span className="flex-1 font-medium text-sm">{member.name}</span>
              <span className="text-xs text-muted-foreground">
                {chores.filter((c) => c.assigneeIds.includes(member.id)).length} chores
              </span>
              <Button
                variant="ghost"
                size="sm"
                className="text-destructive hover:text-destructive hover:bg-destructive/10"
                onClick={() => handleDelete(member.id)}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          ))}
        </div>

        {/* Add member form */}
        <form onSubmit={handleAdd} className="flex gap-2 pt-2 border-t">
          <Input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Member name..."
            className="flex-1"
          />
          <Button type="submit" size="sm" disabled={!newName.trim()}>
            <UserPlus className="w-4 h-4 mr-1" />
            Add
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
