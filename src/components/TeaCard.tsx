import type { TeaEntry } from "../types";
import { TEA_TYPES } from "../types";

interface TeaCardProps {
  tea: TeaEntry;
  onEdit: (tea: TeaEntry) => void;
  onDelete: (id: string) => void;
}

function avg(tea: TeaEntry) {
  return (tea.aroma + tea.taste + tea.finish + tea.overall) / 4;
}

function stars(n: number) {
  return "★".repeat(n) + "☆".repeat(5 - n);
}

export function TeaCard({ tea, onEdit, onDelete }: TeaCardProps) {
  const typeLabel =
    TEA_TYPES.find((t) => t.value === tea.type)?.label ?? tea.type;
  const date = new Date(tea.createdAt).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  const average = avg(tea);

  return (
    <article className="group rounded-2xl border border-leaf-200/70 bg-white/80 p-5 shadow-sm backdrop-blur-sm transition hover:border-leaf-300 hover:shadow-md">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-display text-lg font-semibold text-pot-900">
            {tea.name}
          </h3>
          <p className="mt-0.5 text-sm text-steam-900/55">
            <span className="font-medium text-leaf-800">{typeLabel}</span>
            {tea.brand ? (
              <>
                {" · "}
                {tea.brand}
              </>
            ) : null}
            {" · "}
            {date}
          </p>
        </div>
        <div
          className="rounded-full bg-amber-50 px-3 py-1 text-sm font-semibold tabular-nums text-amber-800"
          title="Average of four scores"
        >
          {average.toFixed(1)} / 5
        </div>
      </div>

      {tea.notes ? (
        <p className="mt-3 text-sm leading-relaxed text-steam-900/75">
          {tea.notes}
        </p>
      ) : null}

      <dl className="mt-4 grid grid-cols-2 gap-2 text-sm sm:grid-cols-4">
        {(
          [
            ["Aroma", tea.aroma],
            ["Taste", tea.taste],
            ["Finish", tea.finish],
            ["Overall", tea.overall],
          ] as const
        ).map(([label, score]) => (
          <div key={label} className="rounded-lg bg-leaf-50/90 px-2 py-1.5">
            <dt className="text-xs font-medium uppercase tracking-wide text-leaf-800/70">
              {label}
            </dt>
            <dd
              className="mt-0.5 font-mono text-steam-900"
              aria-label={`${label}: ${score} of 5`}
            >
              {stars(score)}
            </dd>
          </div>
        ))}
      </dl>

      <div className="mt-4 flex gap-2 opacity-100 sm:opacity-0 sm:transition-opacity sm:group-hover:opacity-100 sm:focus-within:opacity-100">
        <button
          type="button"
          onClick={() => onEdit(tea)}
          className="rounded-lg border border-leaf-300 bg-white px-3 py-1.5 text-xs font-medium text-pot-900 hover:bg-leaf-50"
        >
          Edit
        </button>
        <button
          type="button"
          onClick={() => {
            if (confirm(`Remove “${tea.name}” from your journal?`)) {
              onDelete(tea.id);
            }
          }}
          className="rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-medium text-red-800 hover:bg-red-50"
        >
          Delete
        </button>
      </div>
    </article>
  );
}
