import { useState } from "react";
import type { TeaEntry, TeaType } from "../types";
import { TEA_TYPES } from "../types";
import { StarRow } from "./StarRow";

interface TeaFormProps {
  onSubmit: (entry: Omit<TeaEntry, "id" | "createdAt">) => void;
  initial?: TeaEntry | null;
  onCancelEdit?: () => void;
}

const empty: Omit<TeaEntry, "id" | "createdAt"> = {
  name: "",
  type: "green",
  brand: "",
  notes: "",
  aroma: 3,
  taste: 3,
  finish: 3,
  overall: 3,
};

export function TeaForm({ onSubmit, initial, onCancelEdit }: TeaFormProps) {
  const [form, setForm] = useState<Omit<TeaEntry, "id" | "createdAt">>(() =>
    initial
      ? {
          name: initial.name,
          type: initial.type,
          brand: initial.brand,
          notes: initial.notes,
          aroma: initial.aroma,
          taste: initial.taste,
          finish: initial.finish,
          overall: initial.overall,
        }
      : empty,
  );

  const editing = Boolean(initial);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const name = form.name.trim();
    if (!name) return;
    onSubmit({
      ...form,
      name,
      brand: form.brand.trim(),
      notes: form.notes.trim(),
    });
    if (!editing) {
      setForm(empty);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-leaf-200/80 bg-white/70 p-6 shadow-sm backdrop-blur-sm"
    >
      <h2 className="font-display text-xl font-semibold text-pot-900">
        {editing ? "Edit tasting" : "Log a tasting"}
      </h2>
      <p className="mt-1 text-sm text-steam-900/60">
        Rate aroma, taste, finish, and how much you’d reach for it again.
      </p>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <label className="block sm:col-span-2">
          <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-leaf-800/80">
            Tea name
          </span>
          <input
            required
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            placeholder="e.g. Dragon Well, Earl Grey Supreme"
            className="w-full rounded-xl border border-leaf-200 bg-white px-4 py-2.5 text-steam-900 outline-none ring-leaf-600/30 transition-shadow focus:ring-2"
          />
        </label>

        <label className="block">
          <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-leaf-800/80">
            Type
          </span>
          <select
            value={form.type}
            onChange={(e) =>
              setForm((f) => ({ ...f, type: e.target.value as TeaType }))
            }
            className="w-full rounded-xl border border-leaf-200 bg-white px-4 py-2.5 text-steam-900 outline-none ring-leaf-600/30 focus:ring-2"
          >
            {TEA_TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-leaf-800/80">
            Brand / garden
          </span>
          <input
            value={form.brand}
            onChange={(e) => setForm((f) => ({ ...f, brand: e.target.value }))}
            placeholder="Optional"
            className="w-full rounded-xl border border-leaf-200 bg-white px-4 py-2.5 text-steam-900 outline-none ring-leaf-600/30 focus:ring-2"
          />
        </label>

        <label className="block sm:col-span-2">
          <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-leaf-800/80">
            Notes
          </span>
          <textarea
            value={form.notes}
            onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
            placeholder="Steep time, temperature, impressions…"
            rows={3}
            className="w-full resize-y rounded-xl border border-leaf-200 bg-white px-4 py-2.5 text-steam-900 outline-none ring-leaf-600/30 focus:ring-2"
          />
        </label>
      </div>

      <div className="mt-6 space-y-3 rounded-xl bg-leaf-50/80 p-4">
        <StarRow
          label="Aroma"
          value={form.aroma}
          onChange={(aroma) => setForm((f) => ({ ...f, aroma }))}
        />
        <StarRow
          label="Taste"
          value={form.taste}
          onChange={(taste) => setForm((f) => ({ ...f, taste }))}
        />
        <StarRow
          label="Finish"
          value={form.finish}
          onChange={(finish) => setForm((f) => ({ ...f, finish }))}
        />
        <StarRow
          label="Overall"
          value={form.overall}
          onChange={(overall) => setForm((f) => ({ ...f, overall }))}
        />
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
            className="rounded-xl border border-leaf-300 bg-white px-5 py-2.5 text-sm font-medium text-pot-900 transition hover:bg-leaf-50"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
