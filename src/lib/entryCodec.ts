import type { TeaEntry, TeaType } from "../types";

const VALID_TYPES = new Set<TeaType>([
  "green",
  "black",
  "oolong",
  "white",
  "herbal",
  "pu-erh",
  "other",
]);

const LEGACY_REQUIRED = ["aroma", "taste", "finish", "overall"] as const;

function readFriendName(o: Record<string, unknown>): string {
  if (typeof o.friendName === "string" && o.friendName.trim()) {
    return o.friendName.trim();
  }
  if (typeof o.raterName === "string" && o.raterName.trim()) {
    return o.raterName.trim();
  }
  return "Unknown friend";
}

export function entryFromUnknown(raw: unknown): TeaEntry | null {
  if (!raw || typeof raw !== "object") return null;
  const o = raw as Record<string, unknown>;
  if (typeof o.id !== "string" || typeof o.name !== "string") return null;
  if (typeof o.type !== "string" || !VALID_TYPES.has(o.type as TeaType))
    return null;
  const clampStar = (n: number) =>
    Math.min(5, Math.max(1, Math.round(Number(n))));
  for (const k of LEGACY_REQUIRED) {
    if (typeof o[k] !== "number" || !Number.isFinite(o[k])) return null;
  }
  const opt = (key: "mouthfeel" | "sweetness") => {
    const v = o[key];
    if (typeof v === "number" && Number.isFinite(v)) return clampStar(v);
    return 3;
  };
  return {
    id: o.id,
    friendName: readFriendName(o),
    name: o.name,
    type: o.type as TeaType,
    brand: typeof o.brand === "string" ? o.brand : "",
    notes: typeof o.notes === "string" ? o.notes : "",
    aroma: clampStar(o.aroma as number),
    taste: clampStar(o.taste as number),
    mouthfeel: opt("mouthfeel"),
    finish: clampStar(o.finish as number),
    sweetness: opt("sweetness"),
    overall: clampStar(o.overall as number),
    createdAt:
      typeof o.createdAt === "string"
        ? o.createdAt
        : new Date().toISOString(),
  };
}

export function parseEntriesJson(text: string): TeaEntry[] | null {
  try {
    const data = JSON.parse(text) as unknown;
    if (!Array.isArray(data)) return null;
    const out: TeaEntry[] = [];
    for (const item of data) {
      const e = entryFromUnknown(item);
      if (e) out.push(e);
    }
    return out.length > 0 ? out : null;
  } catch {
    return null;
  }
}
