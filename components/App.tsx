"use client";
import { useState } from "react";
import { CalendarDays, ListTodo, Users, History, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CalendarView } from "@/components/calendar/CalendarView";
import { ChoreModal } from "@/components/modals/ChoreModal";
import { TeamModal } from "@/components/modals/TeamModal";
import { CompletionModal } from "@/components/modals/CompletionModal";
import { ChoresPage } from "@/components/ChoresPage";
import { HistoryPage } from "@/components/HistoryPage";
import { useMembers } from "@/hooks/useMembers";
import { useChores } from "@/hooks/useChores";
import { useCompletions } from "@/hooks/useCompletions";
import type { Chore } from "@/lib/types";

type Tab = "calendar" | "chores" | "team" | "history";

export function App() {
  const [activeTab, setActiveTab] = useState<Tab>("calendar");
  const { members, addMember, updateMember, deleteMember } = useMembers();
  const { chores, addChore, updateChore, deleteChore } = useChores();
  const { completions, addCompletion, deleteCompletion, getCompletion } =
    useCompletions();

  const [choreModalOpen, setChoreModalOpen] = useState(false);
  const [editingChore, setEditingChore] = useState<Chore | undefined>();
  const [teamModalOpen, setTeamModalOpen] = useState(false);
  const [completionModalOpen, setCompletionModalOpen] = useState(false);
  const [selectedChore, setSelectedChore] = useState<Chore | null>(null);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const openAddChore = () => {
    setEditingChore(undefined);
    setChoreModalOpen(true);
  };

  const openEditChore = (chore: Chore) => {
    setEditingChore(chore);
    setChoreModalOpen(true);
  };

  const handleChoreClick = (chore: Chore, date: string) => {
    setSelectedChore(chore);
    setSelectedDate(date);
    setCompletionModalOpen(true);
  };

  const handleSaveChore = (data: Omit<Chore, "id" | "createdAt">) => {
    if (editingChore) {
      updateChore(editingChore.id, data);
    } else {
      addChore(data);
    }
  };

  const handleDeleteMember = (id: string) => {
    chores.forEach((chore) => {
      if (chore.assigneeIds.includes(id)) {
        updateChore(chore.id, {
          assigneeIds: chore.assigneeIds.filter((aid) => aid !== id),
        });
      }
    });
    deleteMember(id);
  };

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: "calendar", label: "Calendar", icon: <CalendarDays className="w-4 h-4" /> },
    { id: "chores", label: "Chores", icon: <ListTodo className="w-4 h-4" /> },
    { id: "team", label: "Team", icon: <Users className="w-4 h-4" /> },
    { id: "history", label: "History", icon: <History className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="border-b bg-white sticky top-0 z-10 shadow-sm">
        <div className="max-w-7xl mx-auto px-5">
          <div className="flex items-center justify-between h-14">
            <div className="flex items-center gap-3">
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center shadow-sm"
                style={{ background: "linear-gradient(135deg, #7c3aed 0%, #a855f7 100%)" }}
              >
                <ListTodo className="w-4 h-4 text-white" />
              </div>
              <h1 className="font-bold text-lg tracking-tight">Office Chore Manager</h1>
            </div>
            <Button
              size="sm"
              onClick={openAddChore}
              className="rounded-full px-4 shadow-sm font-semibold"
            >
              <Plus className="w-4 h-4 mr-1" />
              Add Chore
            </Button>
          </div>
          <nav className="flex gap-0.5 -mb-px">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1.5 px-4 py-2 text-sm border-b-2 transition-all rounded-t ${
                  activeTab === tab.id
                    ? "border-violet-600 text-violet-700 font-semibold bg-violet-50"
                    : "border-transparent text-muted-foreground hover:text-violet-600 hover:bg-violet-50/60"
                }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-5 py-5">
        {activeTab === "calendar" && (
          <div
            className="rounded-xl bg-white border shadow-sm overflow-hidden"
            style={{ height: "calc(100vh - 9.5rem)" }}
          >
            <CalendarView
              chores={chores}
              members={members}
              completions={completions}
              onChoreClick={handleChoreClick}
            />
          </div>
        )}

        {activeTab === "chores" && (
          <div className="rounded-xl bg-white border shadow-sm overflow-hidden">
            <ChoresPage
              chores={chores}
              members={members}
              completions={completions}
              onAdd={openAddChore}
              onEdit={openEditChore}
              onDelete={deleteChore}
            />
          </div>
        )}

        {activeTab === "team" && (
          <div className="max-w-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold">Team Members</h2>
                <p className="text-sm text-muted-foreground mt-0.5">
                  {members.length} member{members.length !== 1 ? "s" : ""}
                </p>
              </div>
              <Button
                onClick={() => setTeamModalOpen(true)}
                className="rounded-full px-4 font-semibold shadow-sm"
              >
                <Plus className="w-4 h-4 mr-1" />
                Manage Team
              </Button>
            </div>

            {members.length === 0 ? (
              <div className="text-center py-16 rounded-xl bg-white border shadow-sm">
                <div className="w-14 h-14 rounded-2xl bg-muted/40 flex items-center justify-center mx-auto mb-3">
                  <Users className="w-7 h-7 text-muted-foreground/50" />
                </div>
                <p className="font-semibold text-muted-foreground">No team members yet</p>
                <p className="text-sm text-muted-foreground/70 mt-1">
                  Add your team to start assigning chores
                </p>
                <Button
                  className="mt-4 rounded-full font-semibold shadow-sm"
                  onClick={() => setTeamModalOpen(true)}
                >
                  Add First Member
                </Button>
              </div>
            ) : (
              <div className="rounded-xl bg-white border shadow-sm overflow-hidden">
                {members.map((m, i) => {
                  const assignedCount = chores.filter((c) =>
                    c.assigneeIds.includes(m.id)
                  ).length;
                  return (
                    <div
                      key={m.id}
                      className={`flex items-center gap-4 px-5 py-4 hover:bg-violet-50/40 transition-colors ${
                        i > 0 ? "border-t" : ""
                      }`}
                    >
                      <div
                        className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-sm shrink-0"
                        style={{ backgroundColor: m.color }}
                      >
                        {m.name.charAt(0).toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm">{m.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {assignedCount} chore{assignedCount !== 1 ? "s" : ""} assigned
                        </p>
                      </div>
                      <span
                        className={`text-xs px-2.5 py-1 rounded-full font-semibold ${
                          assignedCount > 0
                            ? "bg-violet-100 text-violet-700"
                            : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {assignedCount} task{assignedCount !== 1 ? "s" : ""}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {activeTab === "history" && (
          <div className="rounded-xl bg-white border shadow-sm overflow-hidden">
            <HistoryPage
              completions={completions}
              chores={chores}
              members={members}
              onDelete={deleteCompletion}
            />
          </div>
        )}
      </main>

      {/* Modals */}
      <ChoreModal
        open={choreModalOpen}
        onClose={() => setChoreModalOpen(false)}
        onSave={handleSaveChore}
        initialChore={editingChore}
        members={members}
      />
      <TeamModal
        open={teamModalOpen}
        onClose={() => setTeamModalOpen(false)}
        members={members}
        chores={chores}
        onAddMember={addMember}
        onDeleteMember={handleDeleteMember}
        onUpdateMember={updateMember}
      />
      <CompletionModal
        open={completionModalOpen}
        onClose={() => {
          setCompletionModalOpen(false);
          setSelectedChore(null);
          setSelectedDate(null);
        }}
        chore={selectedChore}
        date={selectedDate}
        members={members}
        existingCompletion={
          selectedChore && selectedDate
            ? getCompletion(selectedChore.id, selectedDate)
            : undefined
        }
        onComplete={(choreId, date, memberId, note) =>
          addCompletion({ choreId, date, completedBy: memberId, note })
        }
        onUncomplete={deleteCompletion}
        onEdit={(chore) => {
          setEditingChore(chore);
          setChoreModalOpen(true);
        }}
        onDelete={deleteChore}
      />
    </div>
  );
}
