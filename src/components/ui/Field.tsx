import clsx from "clsx";
import { useId, type ReactNode } from "react";

export function Toggle({
  label,
  hint,
  checked,
  onChange,
  disabled,
}: {
  label: string;
  hint?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
}) {
  const id = useId();
  return (
    <div className="flex items-center justify-between gap-3 py-1.5">
      <label htmlFor={id} className="min-w-0">
        <span className="block text-sm text-shell-700 dark:text-shell-200">
          {label}
        </span>
        {hint && (
          <span className="block text-xs text-shell-500 dark:text-shell-400">
            {hint}
          </span>
        )}
      </label>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={clsx(
          "relative h-5 w-9 shrink-0 rounded-full transition-colors disabled:opacity-45",
          checked ? "bg-sky-500" : "bg-shell-300 dark:bg-shell-600",
        )}
      >
        <span
          className={clsx(
            "absolute top-0.5 size-4 rounded-full bg-white transition-transform",
            checked ? "translate-x-4.5" : "translate-x-0.5",
          )}
        />
      </button>
    </div>
  );
}

export function Slider({
  label,
  value,
  min = 0,
  max = 1,
  step = 0.05,
  format,
  onChange,
}: {
  label: string;
  value: number;
  min?: number;
  max?: number;
  step?: number;
  format?: (value: number) => string;
  onChange: (value: number) => void;
}) {
  const id = useId();
  return (
    <div className="py-1.5">
      <div className="mb-1.5 flex items-baseline justify-between gap-2">
        <label
          htmlFor={id}
          className="text-sm text-shell-700 dark:text-shell-200"
        >
          {label}
        </label>
        <span className="font-mono text-xs text-shell-500 dark:text-shell-400">
          {format ? format(value) : value.toFixed(2)}
        </span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-shell-200 accent-sky-500 dark:bg-shell-700"
      />
    </div>
  );
}

export function SegmentedControl<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <div className="py-1.5">
      <span className="mb-1.5 block text-sm text-shell-700 dark:text-shell-200">
        {label}
      </span>
      <div
        role="radiogroup"
        aria-label={label}
        className="flex gap-0.5 rounded-lg bg-shell-200/70 p-0.5 dark:bg-shell-800"
      >
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={value === option.value}
            onClick={() => onChange(option.value)}
            className={clsx(
              "flex-1 rounded-md px-2 py-1 text-xs font-medium transition-colors",
              value === option.value
                ? "bg-white text-shell-900 shadow-sm dark:bg-shell-600 dark:text-white"
                : "text-shell-600 hover:text-shell-900 dark:text-shell-300 dark:hover:text-white",
            )}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function SettingsGroup({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="border-b border-shell-200 px-3 py-2 last:border-0 dark:border-shell-700/60">
      <h3 className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-shell-500 dark:text-shell-400">
        {title}
      </h3>
      {children}
    </section>
  );
}
