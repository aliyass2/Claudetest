"use client";
import { useState, useEffect, useCallback } from "react";
import { storageGet, storageSet } from "@/lib/storage";
import type { Completion } from "@/lib/types";

const KEY = "completions";

export function useCompletions() {
  const [completions, setCompletions] = useState<Completion[]>([]);

  useEffect(() => {
    setCompletions(storageGet<Completion[]>(KEY, []));
  }, []);

  const persist = useCallback((updated: Completion[]) => {
    setCompletions(updated);
    storageSet(KEY, updated);
  }, []);

  const addCompletion = useCallback(
    (data: Omit<Completion, "id" | "completedAt">) => {
      const newCompletion: Completion = {
        ...data,
        id: crypto.randomUUID(),
        completedAt: new Date().toISOString(),
      };
      persist([...completions, newCompletion]);
      return newCompletion;
    },
    [completions, persist]
  );

  const deleteCompletion = useCallback(
    (id: string) => {
      persist(completions.filter((c) => c.id !== id));
    },
    [completions, persist]
  );

  const isCompleted = useCallback(
    (choreId: string, date: string) => {
      return completions.some((c) => c.choreId === choreId && c.date === date);
    },
    [completions]
  );

  const getCompletion = useCallback(
    (choreId: string, date: string) => {
      return completions.find((c) => c.choreId === choreId && c.date === date);
    },
    [completions]
  );

  return { completions, addCompletion, deleteCompletion, isCompleted, getCompletion };
}
