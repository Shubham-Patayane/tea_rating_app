interface StarRowProps {
  label: string;
  /** Shown on hover/focus on the (i) button. */
  hint?: string;
  value: number;
  onChange: (n: number) => void;
  disabled?: boolean;
}

export function StarRow({
  label,
  hint,
  value,
  onChange,
  disabled,
}: StarRowProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <span className="flex min-w-0 items-center gap-1.5 text-sm font-medium text-steam-900/80 dark:text-leaf-50/75">
        <span className="truncate">{label}</span>
        {hint ? (
          <span className="group relative inline-flex shrink-0">
            <button
              type="button"
              tabIndex={0}
              className="flex h-5 w-5 cursor-help items-center justify-center rounded-full border border-leaf-500/55 bg-white text-[10px] font-bold leading-none text-leaf-800 shadow-sm outline-none ring-leaf-600/30 hover:bg-leaf-50 focus-visible:ring-2 dark:border-leaf-600/50 dark:bg-steam-900/60 dark:text-leaf-100 dark:hover:bg-steam-900/80"
              aria-label={`${label}: ${hint}`}
            >
              i
            </button>
            <span
              role="tooltip"
              className="pointer-events-none invisible absolute bottom-[calc(100%+8px)] left-1/2 z-30 w-[min(20rem,calc(100vw-2rem))] -translate-x-1/2 rounded-xl border border-leaf-200 bg-white px-3 py-2 text-left text-xs font-normal leading-snug text-steam-900 shadow-lg group-hover:visible group-focus-within:visible dark:border-leaf-700/40 dark:bg-steam-900/90 dark:text-leaf-50"
            >
              {hint}
            </span>
          </span>
        ) : null}
      </span>
      <div
        className="flex shrink-0 gap-0.5"
        role="group"
        aria-label={`${label} rating`}
      >
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            disabled={disabled}
            onClick={() => onChange(n)}
            className={`rounded-md px-1 py-0.5 text-lg leading-none transition-colors disabled:opacity-50 ${
              n <= value
                ? "text-amber-500"
                : "text-steam-900/20 hover:text-steam-900/40 dark:text-leaf-50/20 dark:hover:text-leaf-50/40"
            }`}
            aria-pressed={n <= value}
            aria-label={`${n} star${n > 1 ? "s" : ""}`}
          >
            ★
          </button>
        ))}
      </div>
    </div>
  );
}
