import { useCallback, useEffect, useRef, useState } from "react";
import { io, type Socket } from "socket.io-client";
import { getApiBase, getSocketUrl, LOCAL_ONLY } from "./config/sync";
import { entryFromUnknown } from "./lib/entryCodec";
import type { TeaEntry } from "./types";

const STORAGE_KEY = "tea-rating-app-v1";

function loadLocal(): TeaEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    const out: TeaEntry[] = [];
    for (const item of parsed) {
      const e = entryFromUnknown(item);
      if (e) out.push(e);
    }
    return out;
  } catch {
    return [];
  }
}

function saveLocal(list: TeaEntry[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

function normalizeList(raw: unknown): TeaEntry[] {
  if (!Array.isArray(raw)) return [];
  const out: TeaEntry[] = [];
  for (const item of raw) {
    const e = entryFromUnknown(item);
    if (e) out.push(e);
  }
  return out;
}

export type SyncStatus = "local" | "loading" | "live" | "error";

export function useTeas() {
  const localOnly = LOCAL_ONLY;

  const [localTeas, setLocalTeas] = useState<TeaEntry[]>(() =>
    localOnly ? loadLocal() : [],
  );
  const [syncedTeas, setSyncedTeas] = useState<TeaEntry[]>([]);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>(
    localOnly ? "local" : "loading",
  );
  const socketRef = useRef<Socket | null>(null);

  const teas = localOnly ? localTeas : syncedTeas;

  useEffect(() => {
    if (!localOnly) return;
    saveLocal(localTeas);
  }, [localOnly, localTeas]);

  useEffect(() => {
    if (localOnly) return;

    let cancelled = false;
    const api = getApiBase();

    async function pull() {
      try {
        const r = await fetch(`${api}/api/teas`);
        if (!r.ok) throw new Error(String(r.status));
        const data = await r.json();
        if (!cancelled) {
          setSyncedTeas(normalizeList(data));
          setSyncStatus("live");
        }
      } catch {
        if (!cancelled) setSyncStatus("error");
      }
    }

    void pull();

    // In dev, Vite’s WebSocket proxy often logs ECONNABORTED on reconnect; polling
    // uses normal HTTP and avoids that noise. Production uses WebSocket first.
    const socket = io(getSocketUrl(), {
      path: "/socket.io",
      transports: import.meta.env.DEV
        ? ["polling"]
        : ["websocket", "polling"],
    });
    socketRef.current = socket;

    socket.on("sync", (data: unknown) => {
      setSyncedTeas(normalizeList(data));
      setSyncStatus("live");
    });

    socket.on("connect_error", () => {
      setSyncStatus((s) => (s === "live" ? "live" : "error"));
    });

    return () => {
      cancelled = true;
      socket.disconnect();
      socketRef.current = null;
    };
  }, [localOnly]);

  const add = useCallback(
    async (entry: Omit<TeaEntry, "id" | "createdAt">) => {
      if (localOnly) {
        const tea: TeaEntry = {
          ...entry,
          id: crypto.randomUUID(),
          createdAt: new Date().toISOString(),
        };
        setLocalTeas((prev) => [tea, ...prev]);
        return tea.id;
      }
      const api = getApiBase();
      const r = await fetch(`${api}/api/teas`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(entry),
      });
      if (!r.ok) throw new Error("Failed to add tea");
      const created = (await r.json()) as TeaEntry;
      return created.id;
    },
    [localOnly],
  );

  const update = useCallback(
    async (id: string, patch: Partial<TeaEntry>) => {
      if (localOnly) {
        setLocalTeas((prev) =>
          prev.map((t) => (t.id === id ? { ...t, ...patch, id: t.id } : t)),
        );
        return;
      }
      const api = getApiBase();
      const r = await fetch(`${api}/api/teas/${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      if (!r.ok) throw new Error("Failed to update");
    },
    [localOnly],
  );

  const remove = useCallback(
    async (id: string) => {
      if (localOnly) {
        setLocalTeas((prev) => prev.filter((t) => t.id !== id));
        return;
      }
      const api = getApiBase();
      const r = await fetch(`${api}/api/teas/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (!r.ok && r.status !== 204) throw new Error("Failed to delete");
    },
    [localOnly],
  );

  const importEntries = useCallback(
    async (incoming: TeaEntry[], mode: "merge" | "replace") => {
      if (localOnly) {
        const withNewIds = incoming.map((t) => ({
          ...t,
          id: crypto.randomUUID(),
        }));
        setLocalTeas((prev) =>
          mode === "replace" ? withNewIds : [...withNewIds, ...prev],
        );
        return;
      }
      const api = getApiBase();
      const r = await fetch(`${api}/api/teas/import`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode, entries: incoming }),
      });
      if (!r.ok) throw new Error("Import failed");
    },
    [localOnly],
  );

  return { teas, add, update, remove, importEntries, syncStatus };
}
