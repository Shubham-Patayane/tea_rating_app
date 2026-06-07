import type { TeaEntry, TeaType } from "../types";
import { entryAvg } from "./ratingDimensions";

export { entryAvg };

/** Group tastings that are the same tea (name + type + brand, case-insensitive). */
export function teaGroupKey(e: TeaEntry): string {
  const n = e.name.trim().toLowerCase();
  const b = e.brand.trim().toLowerCase();
  return `${n}|${e.type}|${b}`;
}

export interface TeaAggregate {
  key: string;
  displayName: string;
  type: TeaType;
  brand: string;
  ratings: TeaEntry[];
  friendCount: number;
  avgAroma: number;
  avgTaste: number;
  avgMouthfeel: number;
  avgFinish: number;
  avgSweetness: number;
  avgOverall: number;
  /** Mean of each friend’s per-entry average across all dimensions. */
  finalScore: number;
}

export function aggregateByTea(entries: TeaEntry[]): TeaAggregate[] {
  const map = new Map<string, TeaEntry[]>();
  for (const e of entries) {
    const k = teaGroupKey(e);
    const arr = map.get(k) ?? [];
    arr.push(e);
    map.set(k, arr);
  }
  const out: TeaAggregate[] = [];
  for (const [, ratings] of map) {
    const first = ratings[0];
    const friendCount = ratings.length;
    const avgDim = (fn: (e: TeaEntry) => number) =>
      ratings.reduce((s, e) => s + fn(e), 0) / friendCount;
    out.push({
      key: teaGroupKey(first),
      displayName: first.name.trim(),
      type: first.type,
      brand: first.brand.trim(),
      ratings,
      friendCount,
      avgAroma: avgDim((e) => e.aroma),
      avgTaste: avgDim((e) => e.taste),
      avgMouthfeel: avgDim((e) => e.mouthfeel),
      avgFinish: avgDim((e) => e.finish),
      avgSweetness: avgDim((e) => e.sweetness),
      avgOverall: avgDim((e) => e.overall),
      finalScore:
        ratings.reduce((s, e) => s + entryAvg(e), 0) / friendCount,
    });
  }
  out.sort((a, b) => b.finalScore - a.finalScore);
  return out;
}

/** All teas tied for the top final score (within epsilon). */
export function topTier(aggregated: TeaAggregate[]): TeaAggregate[] {
  if (aggregated.length === 0) return [];
  const top = aggregated[0].finalScore;
  const eps = 1e-6;
  return aggregated.filter((a) => Math.abs(a.finalScore - top) < eps);
}

export interface FriendFavorite {
  friendName: string;
  teas: {
    displayName: string;
    type: TeaType;
    brand: string;
    score: number;
  }[];
}

/** Each friend’s highest-scoring tea(s); if they rate the same tea twice, those scores are averaged first. */
export function favoriteTeasPerFriend(entries: TeaEntry[]): FriendFavorite[] {
  const byFriend = new Map<string, TeaEntry[]>();
  for (const e of entries) {
    const n = e.friendName.trim();
    if (!n) continue;
    const arr = byFriend.get(n) ?? [];
    arr.push(e);
    byFriend.set(n, arr);
  }

  const eps = 1e-6;
  const rows: FriendFavorite[] = [];

  for (const [friendName, list] of byFriend) {
    const teaMap = new Map<string, TeaEntry[]>();
    for (const e of list) {
      const k = teaGroupKey(e);
      const arr = teaMap.get(k) ?? [];
      arr.push(e);
      teaMap.set(k, arr);
    }

    const scored: {
      displayName: string;
      type: TeaType;
      brand: string;
      score: number;
    }[] = [];

    for (const [, tastings] of teaMap) {
      const score =
        tastings.reduce((s, e) => s + entryAvg(e), 0) / tastings.length;
      const first = tastings[0];
      scored.push({
        displayName: first.name.trim(),
        type: first.type,
        brand: first.brand.trim(),
        score,
      });
    }

    let max = -1;
    for (const t of scored) max = Math.max(max, t.score);
    const teas = scored.filter((t) => Math.abs(t.score - max) < eps);
    rows.push({ friendName, teas });
  }

  rows.sort((a, b) =>
    a.friendName.localeCompare(b.friendName, undefined, {
      sensitivity: "base",
    }),
  );
  return rows;
}

export interface FriendRatingsRow {
  friendName: string;
  /** Their tastings, best scores first. */
  entries: TeaEntry[];
}

export function entriesSortedByFriend(entries: TeaEntry[]): FriendRatingsRow[] {
  const m = new Map<string, TeaEntry[]>();
  for (const e of entries) {
    const n = e.friendName.trim();
    if (!n) continue;
    const arr = m.get(n) ?? [];
    arr.push(e);
    m.set(n, arr);
  }
  const rows: FriendRatingsRow[] = [];
  for (const [friendName, list] of m) {
    const sorted = [...list].sort((a, b) => entryAvg(b) - entryAvg(a));
    rows.push({ friendName, entries: sorted });
  }
  rows.sort((a, b) =>
    a.friendName.localeCompare(b.friendName, undefined, {
      sensitivity: "base",
    }),
  );
  return rows;
}
