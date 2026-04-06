interface StarRowProps {
  label: string;
  value: number;
  onChange: (n: number) => void;
  disabled?: boolean;
}

export function StarRow({ label, value, onChange, disabled }: StarRowProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <span className="text-sm font-medium text-steam-900/80">{label}</span>
      <div
        className="flex gap-0.5"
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
                : "text-steam-900/20 hover:text-steam-900/40"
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
