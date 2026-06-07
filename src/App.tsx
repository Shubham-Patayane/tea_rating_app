import { useMemo, useRef, useState } from "react";
import type { TeaEntry, TeaType } from "./types";
import { TEA_TYPES } from "./types";
import { TeaForm } from "./components/TeaForm";
import { TeaCard } from "./components/TeaCard";
import { ResultsPanel } from "./components/ResultsPanel";
import { useTeas } from "./useTeas";
import { usePersistedFriend } from "./hooks/usePersistedFriend";
import { useTheme } from "./hooks/useTheme";
import { parseEntriesJson } from "./lib/entryCodec";
import { entryAvg } from "./lib/ratingDimensions";

type SortKey = "date" | "score" | "name";
type Tab = "journal" | "results";

export default function App() {
  const { teas, add, update, remove, importEntries, syncStatus } = useTeas();
  const { friendName, setFriendName } = usePersistedFriend();
  const { theme, toggleTheme } = useTheme();
  const [editing, setEditing] = useState<TeaEntry | null>(null);
  const [filterType, setFilterType] = useState<TeaType | "all">("all");
  const [filterFriend, setFilterFriend] = useState<string>("all");
  const [sort, setSort] = useState<SortKey>("date");
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<Tab>("journal");
  const importRef = useRef<HTMLInputElement>(null);

  const friends = useMemo(() => {
    const set = new Set<string>();
    for (const t of teas) {
      if (t.friendName.trim()) set.add(t.friendName.trim());
    }
    return [...set].sort((a, b) => a.localeCompare(b, undefined, { sensitivity: "base" }));
  }, [teas]);

  /** Distinct tea names for autocomplete; one spelling per name (case-insensitive). */
  const knownTeaNames = useMemo(() => {
    const byLower = new Map<string, string>();
    for (const t of teas) {
      const n = t.name.trim();
      if (!n) continue;
      const key = n.toLowerCase();
      if (!byLower.has(key)) byLower.set(key, n);
    }
    return [...byLower.values()].sort((a, b) =>
      a.localeCompare(b, undefined, { sensitivity: "base" }),
    );
  }, [teas]);

  /** Distinct brands/gardens; one spelling per value (case-insensitive). */
  const knownBrandNames = useMemo(() => {
    const byLower = new Map<string, string>();
    for (const t of teas) {
      const b = t.brand.trim();
      if (!b) continue;
      const key = b.toLowerCase();
      if (!byLower.has(key)) byLower.set(key, b);
    }
    return [...byLower.values()].sort((a, b) =>
      a.localeCompare(b, undefined, { sensitivity: "base" }),
    );
  }, [teas]);

  const filteredSorted = useMemo(() => {
    let list = [...teas];
    const q = query.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (t) =>
          t.name.toLowerCase().includes(q) ||
          t.brand.toLowerCase().includes(q) ||
          t.notes.toLowerCase().includes(q) ||
          t.friendName.toLowerCase().includes(q),
      );
    }
    if (filterType !== "all") {
      list = list.filter((t) => t.type === filterType);
    }
    if (filterFriend !== "all") {
      list = list.filter((t) => t.friendName.trim() === filterFriend);
    }
    list.sort((a, b) => {
      if (sort === "name") {
        return a.name.localeCompare(b.name, undefined, { sensitivity: "base" });
      }
      if (sort === "score") {
        return entryAvg(b) - entryAvg(a);
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
    return list;
  }, [teas, filterType, filterFriend, sort, query]);

  async function handleSubmit(entry: Omit<TeaEntry, "id" | "createdAt">) {
    if (editing) {
      await update(editing.id, entry);
      setEditing(null);
    } else {
      await add(entry);
    }
  }

  function exportData() {
    const blob = new Blob([JSON.stringify(teas, null, 2)], {
      type: "application/json",
    });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `tea-ratings-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  function onImportFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      void (async () => {
        const text = String(reader.result ?? "");
        const parsed = parseEntriesJson(text);
        if (!parsed) {
          alert("Could not read that file. Use a JSON export from this app.");
          return;
        }
        const merge = confirm(
          "Merge with existing tastings?\n\nOK = add to current list.\nCancel = replace everything with this file.",
        );
        try {
          await importEntries(parsed, merge ? "merge" : "replace");
        } catch {
          alert("Import failed. Check that the sync server is running.");
        }
      })();
    };
    reader.readAsText(file);
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 pb-16 sm:px-6">
      <header className="mb-10 text-center">
        <div className="mb-4 flex items-center justify-between">
          <div />
          <button
            type="button"
            onClick={toggleTheme}
            className="rounded-xl border border-leaf-300 bg-white/70 px-3 py-2 text-xs font-semibold tracking-wide text-pot-900 shadow-sm backdrop-blur-sm transition hover:bg-leaf-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-leaf-600/40 dark:border-leaf-700/40 dark:bg-steam-900/50 dark:text-leaf-50 dark:hover:bg-steam-900/70"
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
          >
            {theme === "dark" ? "Light mode" : "Dark mode"}
          </button>
        </div>
        <p className="font-display text-sm font-medium tracking-wide text-leaf-700 dark:text-leaf-200">
          Steep, sip, score
        </p>
        <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight text-pot-900 sm:text-5xl dark:text-leaf-50">
          Tea rating journal
        </h1>
        <p className="mx-auto mt-3 max-w-lg text-steam-900/65 dark:text-leaf-50/70">
          Each friend logs the same teas under their own name. Results shows who
          scored what, everyone’s personal favorite, and the group’s top tea.
        </p>
      </header>

      <nav
        className="mb-8 flex justify-center gap-2 rounded-2xl border border-leaf-200 bg-white/60 p-1.5 shadow-sm dark:border-leaf-700/40 dark:bg-steam-900/50"
        aria-label="Main"
      >
        <button
          type="button"
          onClick={() => setTab("journal")}
          className={`rounded-xl px-5 py-2.5 text-sm font-semibold transition ${
            tab === "journal"
              ? "bg-leaf-800 text-white shadow-sm"
              : "text-pot-900 hover:bg-leaf-50 dark:text-leaf-50 dark:hover:bg-steam-900/70"
          }`}
        >
          Journal
        </button>
        <button
          type="button"
          onClick={() => setTab("results")}
          className={`rounded-xl px-5 py-2.5 text-sm font-semibold transition ${
            tab === "results"
              ? "bg-leaf-800 text-white shadow-sm"
              : "text-pot-900 hover:bg-leaf-50 dark:text-leaf-50 dark:hover:bg-steam-900/70"
          }`}
        >
          Results
        </button>
      </nav>

      {syncStatus === "loading" ? (
        <p className="mb-6 rounded-xl border border-leaf-200 bg-white/80 px-4 py-3 text-center text-sm text-steam-900/75 dark:border-leaf-700/40 dark:bg-steam-900/55 dark:text-leaf-50/75">
          Connecting to the shared session…
        </p>
      ) : null}
      {syncStatus === "error" ? (
        <p className="mb-6 rounded-xl border border-red-200 bg-red-50/90 px-4 py-3 text-center text-sm text-red-900">
          Could not reach the sync server. On the host computer run{" "}
          <code className="rounded bg-red-100 px-1 py-0.5 font-mono text-xs">
            npm run dev
          </code>{" "}
          (starts the API and the app). Friends should open the host&apos;s{" "}
          <strong>Network</strong> URL from the terminal, not{" "}
          <code className="font-mono text-xs">localhost</code>. For offline-only
          mode, create{" "}
          <code className="font-mono text-xs">.env.local</code> with{" "}
          <code className="font-mono text-xs">VITE_LOCAL_ONLY=true</code> and
          use{" "}
          <code className="font-mono text-xs">npm run dev:local</code>.
        </p>
      ) : null}
      {syncStatus === "live" ? (
        <p className="mb-6 rounded-xl border border-leaf-300 bg-leaf-50/90 px-4 py-3 text-center text-sm text-leaf-900 dark:border-leaf-700/40 dark:bg-steam-900/55 dark:text-leaf-50/85">
          Live sync on — everyone on this link sees the same tastings.
        </p>
      ) : null}

      {tab === "journal" ? (
        <>
          <TeaForm
            key={editing?.id ?? "new"}
            friendName={friendName}
            onFriendNameChange={setFriendName}
            knownFriendNames={friends}
            knownTeaNames={knownTeaNames}
            knownBrandNames={knownBrandNames}
            journalTeas={teas}
            onSubmit={handleSubmit}
            initial={editing}
            onCancelEdit={editing ? () => setEditing(null) : undefined}
          />

          <section className="mt-12" aria-labelledby="journal-heading">
            <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2
                  id="journal-heading"
                  className="font-display text-2xl font-semibold text-pot-900 dark:text-leaf-50"
                >
                  All tastings
                </h2>
                <p className="mt-1 text-sm text-steam-900/55 dark:text-leaf-50/55">
                  {filteredSorted.length} tasting
                  {filteredSorted.length === 1 ? "" : "s"}
                  {teas.length !== filteredSorted.length
                    ? ` (${teas.length} total)`
                    : ""}
                </p>
              </div>
            </div>

            <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <label className="flex min-w-0 flex-1 flex-col gap-1 sm:max-w-xs">
                <span className="text-xs font-semibold uppercase tracking-wide text-leaf-800/80">
                  Search
                </span>
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Tea, friend, notes…"
                  type="search"
                  className="rounded-xl border border-leaf-200 bg-white/90 px-4 py-2 text-sm text-steam-900 outline-none ring-leaf-600/30 focus:ring-2 dark:border-leaf-700/40 dark:bg-steam-900/55 dark:text-leaf-50"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold uppercase tracking-wide text-leaf-800/80">
                  Friend
                </span>
                <select
                  value={filterFriend}
                  onChange={(e) => setFilterFriend(e.target.value)}
                  className="rounded-xl border border-leaf-200 bg-white/90 px-4 py-2 text-sm text-steam-900 outline-none ring-leaf-600/30 focus:ring-2 dark:border-leaf-700/40 dark:bg-steam-900/55 dark:text-leaf-50"
                >
                  <option value="all">Everyone</option>
                  {friends.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold uppercase tracking-wide text-leaf-800/80">
                  Type
                </span>
                <select
                  value={filterType}
                  onChange={(e) =>
                    setFilterType(e.target.value as TeaType | "all")
                  }
                  className="rounded-xl border border-leaf-200 bg-white/90 px-4 py-2 text-sm text-steam-900 outline-none ring-leaf-600/30 focus:ring-2 dark:border-leaf-700/40 dark:bg-steam-900/55 dark:text-leaf-50"
                >
                  <option value="all">All types</option>
                  {TEA_TYPES.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold uppercase tracking-wide text-leaf-800/80">
                  Sort
                </span>
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value as SortKey)}
                  className="rounded-xl border border-leaf-200 bg-white/90 px-4 py-2 text-sm text-steam-900 outline-none ring-leaf-600/30 focus:ring-2 dark:border-leaf-700/40 dark:bg-steam-900/55 dark:text-leaf-50"
                >
                  <option value="date">Newest first</option>
                  <option value="score">Highest score</option>
                  <option value="name">Tea name (A–Z)</option>
                </select>
              </label>
            </div>

            {filteredSorted.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-leaf-300 bg-white/50 py-12 text-center text-steam-900/50 dark:border-leaf-700/40 dark:bg-steam-900/35 dark:text-leaf-50/55">
                {teas.length === 0
                  ? "No tastings yet. Add your first tea above."
                  : "No tastings match your filters."}
              </p>
            ) : (
              <ul className="space-y-4">
                {filteredSorted.map((tea) => (
                  <li key={tea.id}>
                    <TeaCard
                      tea={tea}
                      onEdit={setEditing}
                      onDelete={async (id) => {
                        try {
                          await remove(id);
                          if (editing?.id === id) setEditing(null);
                        } catch {
                          alert("Could not delete. Check your connection.");
                        }
                      }}
                    />
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      ) : (
        <ResultsPanel teas={teas} />
      )}

      <footer className="mt-16 space-y-4 border-t border-leaf-200/60 pt-8 text-center text-xs text-steam-900/40 dark:border-leaf-700/30 dark:text-leaf-50/45">
        <p>
          {syncStatus === "local"
            ? "Stored in this browser only. Import/export JSON to move data."
            : syncStatus === "live"
              ? "Shared data is saved on the host machine under server/data/teas.json."
              : syncStatus === "loading"
                ? "Connecting…"
                : "Not connected to the sync server."}
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          <button
            type="button"
            onClick={exportData}
            disabled={teas.length === 0}
            className="rounded-lg border border-leaf-300 bg-white px-3 py-1.5 font-medium text-pot-900 transition hover:bg-leaf-50 disabled:opacity-40 dark:border-leaf-700/40 dark:bg-steam-900/55 dark:text-leaf-50 dark:hover:bg-steam-900/75"
          >
            Export JSON
          </button>
          <button
            type="button"
            onClick={() => importRef.current?.click()}
            className="rounded-lg border border-leaf-300 bg-white px-3 py-1.5 font-medium text-pot-900 transition hover:bg-leaf-50 dark:border-leaf-700/40 dark:bg-steam-900/55 dark:text-leaf-50 dark:hover:bg-steam-900/75"
          >
            Import JSON
          </button>
          <input
            ref={importRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={onImportFile}
          />
        </div>
      </footer>
    </div>
  );
}
