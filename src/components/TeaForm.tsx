import { useEffect, useId, useMemo, useRef, useState, type FormEvent } from "react";
import type { TeaEntry, TeaType } from "../types";
import { TEA_TYPES } from "../types";
import { RATING_DEFINITIONS } from "../lib/ratingDimensions";
import { StarRow } from "./StarRow";

interface TeaFormProps {
  friendName: string;
  onFriendNameChange: (name: string) => void;
  /** Names already used in the journal — shown as pickable suggestions. */
  knownFriendNames: string[];
  /** Tea names already logged — same datalist pattern as friends. */
  knownTeaNames: string[];
  /** Brands / gardens already used — optional field, same suggestion UX. */
  knownBrandNames: string[];
  /** Used to fill type + brand when tea name matches a previous entry (latest wins). */
  journalTeas: TeaEntry[];
  onSubmit: (
    entry: Omit<TeaEntry, "id" | "createdAt">,
  ) => void | Promise<void>;
  initial?: TeaEntry | null;
  onCancelEdit?: () => void;
}

const empty: Omit<TeaEntry, "id" | "createdAt"> = {
  friendName: "",
  name: "",
  type: "green",
  brand: "",
  notes: "",
  aroma: 3,
  taste: 3,
  mouthfeel: 3,
  finish: 3,
  sweetness: 3,
  overall: 3,
};

export function TeaForm({
  friendName,
  onFriendNameChange,
  knownFriendNames,
  knownTeaNames,
  knownBrandNames,
  journalTeas,
  onSubmit,
  initial,
  onCancelEdit,
}: TeaFormProps) {
  const friendListId = useId();
  const teaListId = useId();
  const brandListId = useId();
  const prevTeaNameRef = useRef("");
  const [form, setForm] = useState<Omit<TeaEntry, "id" | "createdAt">>(() =>
    initial
      ? {
          friendName: initial.friendName,
          name: initial.name,
          type: initial.type,
          brand: initial.brand,
          notes: initial.notes,
          aroma: initial.aroma,
          taste: initial.taste,
          mouthfeel: initial.mouthfeel,
          finish: initial.finish,
          sweetness: initial.sweetness,
          overall: initial.overall,
        }
      : empty,
  );

  const editing = Boolean(initial);

  const hintsByTeaName = useMemo(() => {
    const map = new Map<string, { type: TeaType; brand: string }>();
    const sorted = [...journalTeas].sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
    for (const t of sorted) {
      const key = t.name.trim().toLowerCase();
      if (!key) continue;
      if (!map.has(key)) {
        map.set(key, { type: t.type, brand: t.brand });
      }
    }
    return map;
  }, [journalTeas]);

  useEffect(() => {
    prevTeaNameRef.current = initial?.name?.trim() ? initial.name : "";
  }, [initial?.id, initial?.name]);

  function onTeaNameChange(value: string) {
    const prevNorm = prevTeaNameRef.current.trim().toLowerCase();
    const newNorm = value.trim().toLowerCase();

    setForm((f) => {
      if (!newNorm) {
        return { ...f, name: value };
      }
      const hint = hintsByTeaName.get(newNorm);
      if (hint && prevNorm !== newNorm) {
        return { ...f, name: value, type: hint.type, brand: hint.brand };
      }
      return { ...f, name: value };
    });

    prevTeaNameRef.current = value;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const name = form.name.trim();
    if (!name) return;
    const who = editing ? form.friendName.trim() : friendName.trim();
    if (!who) return;
    try {
      await onSubmit({
        ...form,
        friendName: who,
        name,
        brand: form.brand.trim(),
        notes: form.notes.trim(),
      });
      if (!editing) {
        setForm(empty);
        prevTeaNameRef.current = "";
      }
    } catch (err) {
      alert(err instanceof Error ? err.message : "Could not save. Try again.");
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-leaf-200/80 bg-white/70 p-6 shadow-sm backdrop-blur-sm dark:border-leaf-700/40 dark:bg-steam-900/45"
    >
      <h2 className="font-display text-xl font-semibold text-pot-900 dark:text-leaf-50">
        {editing ? "Edit tasting" : "Log a tasting"}
      </h2>
      <p className="mt-1 text-sm text-steam-900/60 dark:text-leaf-50/65">
        Each friend uses their own name so you can see who scored what and
        everyone’s favorite tea at the end.
      </p>

      {!editing ? (
        <label className="mt-5 block">
          <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-leaf-800/80 dark:text-leaf-200/80">
            Your name
          </span>
          <input
            required
            list={friendListId}
            value={friendName}
            onChange={(e) => onFriendNameChange(e.target.value)}
            placeholder="Type or pick from list"
            autoComplete="off"
            className="w-full rounded-xl border border-leaf-200 bg-white px-4 py-2.5 text-steam-900 outline-none ring-leaf-600/30 transition-shadow focus:ring-2 dark:border-leaf-700/40 dark:bg-steam-900/55 dark:text-leaf-50"
          />
          <span className="mt-1 block text-xs text-steam-900/50 dark:text-leaf-50/45">
            {knownFriendNames.length > 0
              ? "Click the field to see friends who already have entries, or type someone new."
              : "First entry for this session — type your name."}
          </span>
        </label>
      ) : (
        <label className="mt-5 block">
          <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-leaf-800/80 dark:text-leaf-200/80">
            Friend name
          </span>
          <input
            required
            list={friendListId}
            value={form.friendName}
            onChange={(e) =>
              setForm((f) => ({ ...f, friendName: e.target.value }))
            }
            placeholder="Type or pick from list"
            autoComplete="off"
            className="w-full rounded-xl border border-leaf-200 bg-white px-4 py-2.5 text-steam-900 outline-none ring-leaf-600/30 focus:ring-2 dark:border-leaf-700/40 dark:bg-steam-900/55 dark:text-leaf-50"
          />
        </label>
      )}

      <datalist id={friendListId}>
        {knownFriendNames.map((name) => (
          <option key={name} value={name} />
        ))}
      </datalist>

      <datalist id={teaListId}>
        {knownTeaNames.map((name) => (
          <option key={name} value={name} />
        ))}
      </datalist>

      <datalist id={brandListId}>
        {knownBrandNames.map((name) => (
          <option key={name} value={name} />
        ))}
      </datalist>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <label className="block sm:col-span-2">
          <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-leaf-800/80 dark:text-leaf-200/80">
            Tea name
          </span>
          <input
            required
            list={teaListId}
            value={form.name}
            onChange={(e) => onTeaNameChange(e.target.value)}
            placeholder="Type or pick from list"
            autoComplete="off"
            className="w-full rounded-xl border border-leaf-200 bg-white px-4 py-2.5 text-steam-900 outline-none ring-leaf-600/30 transition-shadow focus:ring-2 dark:border-leaf-700/40 dark:bg-steam-900/55 dark:text-leaf-50"
          />
          <span className="mt-1 block text-xs text-steam-900/50 dark:text-leaf-50/45">
            {knownTeaNames.length > 0
              ? "Pick or type a name that’s already in the journal — type and brand fill from the latest entry (you can still change them)."
              : "First tea — type its name; it’ll appear in this list for the next person."}
          </span>
        </label>

        <label className="block">
          <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-leaf-800/80 dark:text-leaf-200/80">
            Type
          </span>
          <select
            value={form.type}
            onChange={(e) =>
              setForm((f) => ({ ...f, type: e.target.value as TeaType }))
            }
            className="w-full rounded-xl border border-leaf-200 bg-white px-4 py-2.5 text-steam-900 outline-none ring-leaf-600/30 focus:ring-2 dark:border-leaf-700/40 dark:bg-steam-900/55 dark:text-leaf-50"
          >
            {TEA_TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-leaf-800/80 dark:text-leaf-200/80">
            Brand / garden
          </span>
          <input
            list={brandListId}
            value={form.brand}
            onChange={(e) => setForm((f) => ({ ...f, brand: e.target.value }))}
            placeholder="Type or pick from list"
            autoComplete="off"
            className="w-full rounded-xl border border-leaf-200 bg-white px-4 py-2.5 text-steam-900 outline-none ring-leaf-600/30 focus:ring-2 dark:border-leaf-700/40 dark:bg-steam-900/55 dark:text-leaf-50"
          />
          <span className="mt-1 block text-xs text-steam-900/50 dark:text-leaf-50/45">
            {knownBrandNames.length > 0
              ? "Optional — reuse a brand so grouping in Results stays consistent."
              : "Optional — add a brand or garden if you use it for grouping."}
          </span>
        </label>

        <label className="block sm:col-span-2">
          <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-leaf-800/80 dark:text-leaf-200/80">
            Notes
          </span>
          <textarea
            value={form.notes}
            onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
            placeholder="Steep time, temperature, impressions…"
            rows={3}
            className="w-full resize-y rounded-xl border border-leaf-200 bg-white px-4 py-2.5 text-steam-900 outline-none ring-leaf-600/30 focus:ring-2 dark:border-leaf-700/40 dark:bg-steam-900/55 dark:text-leaf-50"
          />
        </label>
      </div>

      <div className="mt-6 space-y-3 rounded-xl bg-leaf-50/80 p-4 dark:bg-steam-900/35">
        {RATING_DEFINITIONS.map((d) => (
          <StarRow
            key={d.key}
            label={d.label}
            hint={d.hint}
            value={form[d.key]}
            onChange={(n) =>
              setForm((f) => ({
                ...f,
                [d.key]: n,
              }))
            }
          />
        ))}
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <button
          type="submit"
          className="rounded-xl bg-leaf-800 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-leaf-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-leaf-600 focus-visible:ring-offset-2"
        >
          {editing ? "Save changes" : "Add to journal"}
        </button>
        {editing && onCancelEdit && (
          <button
            type="button"
            onClick={onCancelEdit}
            className="rounded-xl border border-leaf-300 bg-white px-5 py-2.5 text-sm font-medium text-pot-900 transition hover:bg-leaf-50 dark:border-leaf-700/40 dark:bg-steam-900/55 dark:text-leaf-50 dark:hover:bg-steam-900/75"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
