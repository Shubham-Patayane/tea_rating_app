import { useMemo, useState } from "react";
import type { TeaEntry, TeaType } from "./types";
import { TEA_TYPES } from "./types";
import { TeaForm } from "./components/TeaForm";
import { TeaCard } from "./components/TeaCard";
import { useTeas } from "./useTeas";

type SortKey = "date" | "score" | "name";

export default function App() {
  const { teas, add, update, remove } = useTeas();
  const [editing, setEditing] = useState<TeaEntry | null>(null);
  const [filterType, setFilterType] = useState<TeaType | "all">("all");
  const [sort, setSort] = useState<SortKey>("date");
  const [query, setQuery] = useState("");

  const filteredSorted = useMemo(() => {
    let list = [...teas];
    const q = query.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (t) =>
          t.name.toLowerCase().includes(q) ||
          t.brand.toLowerCase().includes(q) ||
          t.notes.toLowerCase().includes(q),
      );
    }
    if (filterType !== "all") {
      list = list.filter((t) => t.type === filterType);
    }
    list.sort((a, b) => {
      if (sort === "name") {
        return a.name.localeCompare(b.name, undefined, { sensitivity: "base" });
      }
      if (sort === "score") {
        const sa =
          (a.aroma + a.taste + a.finish + a.overall) / 4;
        const sb =
          (b.aroma + b.taste + b.finish + b.overall) / 4;
        return sb - sa;
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
    return list;
  }, [teas, filterType, sort, query]);

  function handleSubmit(entry: Omit<TeaEntry, "id" | "createdAt">) {
    if (editing) {
      update(editing.id, entry);
      setEditing(null);
    } else {
      add(entry);
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 pb-16 sm:px-6">
      <header className="mb-10 text-center">
        <p className="font-display text-sm font-medium tracking-wide text-leaf-700">
          Steep, sip, score
        </p>
        <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight text-pot-900 sm:text-5xl">
          Tea rating journal
        </h1>
        <p className="mx-auto mt-3 max-w-lg text-steam-900/65">
          Keep a personal log of teas you try—aroma, taste, finish, and whether
          you’d brew it again.
        </p>
      </header>

      <TeaForm
        key={editing?.id ?? "new"}
        onSubmit={handleSubmit}
        initial={editing}
        onCancelEdit={editing ? () => setEditing(null) : undefined}
      />

      <section className="mt-12" aria-labelledby="journal-heading">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2
              id="journal-heading"
              className="font-display text-2xl font-semibold text-pot-900"
            >
              Your journal
            </h2>
            <p className="mt-1 text-sm text-steam-900/55">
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
              placeholder="Name, brand, notes…"
              type="search"
              className="rounded-xl border border-leaf-200 bg-white/90 px-4 py-2 text-sm outline-none ring-leaf-600/30 focus:ring-2"
            />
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
              className="rounded-xl border border-leaf-200 bg-white/90 px-4 py-2 text-sm outline-none ring-leaf-600/30 focus:ring-2"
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
              className="rounded-xl border border-leaf-200 bg-white/90 px-4 py-2 text-sm outline-none ring-leaf-600/30 focus:ring-2"
            >
              <option value="date">Newest first</option>
              <option value="score">Highest score</option>
              <option value="name">Name (A–Z)</option>
            </select>
          </label>
        </div>

        {filteredSorted.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-leaf-300 bg-white/50 py-12 text-center text-steam-900/50">
            {teas.length === 0
              ? "No tastings yet. Add your first tea above."
              : "No teas match your filters."}
          </p>
        ) : (
          <ul className="space-y-4">
            {filteredSorted.map((tea) => (
              <li key={tea.id}>
                <TeaCard
                  tea={tea}
                  onEdit={setEditing}
                  onDelete={(id) => {
                    remove(id);
                    if (editing?.id === id) setEditing(null);
                  }}
                />
              </li>
            ))}
          </ul>
        )}
      </section>

      <footer className="mt-16 text-center text-xs text-steam-900/40">
        Data stays in this browser (local storage).
      </footer>
    </div>
  );
}
