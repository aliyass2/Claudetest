"use client";
import { useState, useEffect, useCallback } from "react";
import { storageGet, storageSet } from "@/lib/storage";
import type { Chore } from "@/lib/types";

const KEY = "chores";

export function useChores() {
  const [chores, setChores] = useState<Chore[]>([]);

  useEffect(() => {
    setChores(storageGet<Chore[]>(KEY, []));
  }, []);

  const persist = useCallback((updated: Chore[]) => {
    setChores(updated);
    storageSet(KEY, updated);
  }, []);

  const addChore = useCallback(
    (chore: Omit<Chore, "id" | "createdAt">) => {
      const newChore: Chore = {
        ...chore,
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
      };
      persist([...chores, newChore]);
      return newChore;
    },
    [chores, persist]
  );

  const updateChore = useCallback(
    (id: string, updates: Partial<Omit<Chore, "id" | "createdAt">>) => {
      persist(chores.map((c) => (c.id === id ? { ...c, ...updates } : c)));
    },
    [chores, persist]
  );

  const deleteChore = useCallback(
    (id: string) => {
      persist(chores.filter((c) => c.id !== id));
    },
    [chores, persist]
  );

  return { chores, addChore, updateChore, deleteChore };
}
