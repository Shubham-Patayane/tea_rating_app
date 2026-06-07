import type { TeaEntry } from "../types";
import { TEA_TYPES } from "../types";
import { entryAvg, RATING_DEFINITIONS } from "../lib/ratingDimensions";

interface TeaCardProps {
  tea: TeaEntry;
  onEdit: (tea: TeaEntry) => void;
  onDelete: (id: string) => void | Promise<void>;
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
  const average = entryAvg(tea);

  return (
    <article className="group rounded-2xl border border-leaf-200/70 bg-white/80 p-5 shadow-sm backdrop-blur-sm transition hover:border-leaf-300 hover:shadow-md dark:border-leaf-700/40 dark:bg-steam-900/45 dark:hover:border-leaf-600/50">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-display text-lg font-semibold text-pot-900 dark:text-leaf-50">
            {tea.name}
          </h3>
          <p className="mt-0.5 text-sm text-steam-900/55 dark:text-leaf-50/60">
            <span className="font-medium text-pot-700 dark:text-leaf-200">
              {tea.friendName}
            </span>
            {" · "}
            <span className="font-medium text-leaf-800 dark:text-leaf-200">
              {typeLabel}
            </span>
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
          className="rounded-full bg-amber-50 px-3 py-1 text-sm font-semibold tabular-nums text-amber-800 dark:bg-amber-200/10 dark:text-amber-200"
          title="Average of all star rows"
        >
          {average.toFixed(1)} / 5
        </div>
      </div>

      {tea.notes ? (
        <p className="mt-3 text-sm leading-relaxed text-steam-900/75 dark:text-leaf-50/70">
          {tea.notes}
        </p>
      ) : null}

      <dl className="mt-4 grid grid-cols-2 gap-2 text-sm sm:grid-cols-3">
        {RATING_DEFINITIONS.map((d) => (
          <div
            key={d.key}
            className="rounded-lg bg-leaf-50/90 px-2 py-1.5 dark:bg-steam-900/35"
          >
            <dt
              className="text-xs font-medium uppercase tracking-wide text-leaf-800/70 dark:text-leaf-200/75"
              title={d.hint}
            >
              {d.label}
            </dt>
            <dd
              className="mt-0.5 font-mono text-steam-900 dark:text-leaf-50"
              aria-label={`${d.label}: ${tea[d.key]} of 5`}
            >
              {stars(tea[d.key])}
            </dd>
          </div>
        ))}
      </dl>

      <div className="mt-4 flex gap-2 opacity-100 sm:opacity-0 sm:transition-opacity sm:group-hover:opacity-100 sm:focus-within:opacity-100">
        <button
          type="button"
          onClick={() => onEdit(tea)}
          className="rounded-lg border border-leaf-300 bg-white px-3 py-1.5 text-xs font-medium text-pot-900 hover:bg-leaf-50 dark:border-leaf-700/40 dark:bg-steam-900/55 dark:text-leaf-50 dark:hover:bg-steam-900/75"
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
          className="rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-medium text-red-800 hover:bg-red-50 dark:border-red-900/50 dark:bg-steam-900/55 dark:text-red-200 dark:hover:bg-red-950/35"
        >
          Delete
        </button>
      </div>
    </article>
  );
}
