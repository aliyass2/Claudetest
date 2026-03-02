"use client";
import { useState, useEffect, useCallback } from "react";
import { storageGet, storageSet } from "@/lib/storage";
import { pickMemberColor } from "@/lib/colors";
import type { Member } from "@/lib/types";

const KEY = "members";

export function useMembers() {
  const [members, setMembers] = useState<Member[]>([]);

  useEffect(() => {
    setMembers(storageGet<Member[]>(KEY, []));
  }, []);

  const persist = useCallback((updated: Member[]) => {
    setMembers(updated);
    storageSet(KEY, updated);
  }, []);

  const addMember = useCallback(
    (name: string) => {
      const newMember: Member = {
        id: crypto.randomUUID(),
        name: name.trim(),
        color: pickMemberColor(members.length),
        createdAt: new Date().toISOString(),
      };
      persist([...members, newMember]);
      return newMember;
    },
    [members, persist]
  );

  const updateMember = useCallback(
    (id: string, updates: Partial<Pick<Member, "name" | "color">>) => {
      persist(members.map((m) => (m.id === id ? { ...m, ...updates } : m)));
    },
    [members, persist]
  );

  const deleteMember = useCallback(
    (id: string) => {
      persist(members.filter((m) => m.id !== id));
    },
    [members, persist]
  );

  return { members, addMember, updateMember, deleteMember };
}
