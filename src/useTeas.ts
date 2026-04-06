import { useCallback, useEffect, useState } from "react";
import type { TeaEntry } from "./types";

const STORAGE_KEY = "tea-rating-app-v1";

function load(): TeaEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed as TeaEntry[];
  } catch {
    return [];
  }
}

function save(teas: TeaEntry[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(teas));
}

export function useTeas() {
  const [teas, setTeas] = useState<TeaEntry[]>(load);

  useEffect(() => {
    save(teas);
  }, [teas]);

  const add = useCallback((entry: Omit<TeaEntry, "id" | "createdAt">) => {
    const tea: TeaEntry = {
      ...entry,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    };
    setTeas((prev) => [tea, ...prev]);
    return tea.id;
  }, []);

  const update = useCallback((id: string, patch: Partial<TeaEntry>) => {
    setTeas((prev) =>
      prev.map((t) => (t.id === id ? { ...t, ...patch, id: t.id } : t)),
    );
  }, []);

  const remove = useCallback((id: string) => {
    setTeas((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return { teas, add, update, remove };
}
