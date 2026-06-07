/** Set `VITE_LOCAL_ONLY=true` to use browser storage only (no server). */
export const LOCAL_ONLY = import.meta.env.VITE_LOCAL_ONLY === "true";

/** Optional full origin, e.g. `http://192.168.1.10:4000` for a remote API. Empty = same origin (Vite proxy in dev, or app served by Node in prod). */
export function getApiBase(): string {
  const s = import.meta.env.VITE_SYNC_SERVER;
  if (typeof s === "string" && s.trim()) return s.replace(/\/$/, "");
  return "";
}

/** Socket.io connects here; same rules as API (empty = current page origin). */
export function getSocketUrl(): string {
  const b = getApiBase();
  if (b) return b;
  if (typeof globalThis.location !== "undefined") return globalThis.location.origin;
  return "";
}
