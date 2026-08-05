import clsx from "clsx";
import type { ReactNode } from "react";
import { Icon, type IconName } from "./Icon";

export function Spinner({ size = 16 }: { size?: number }) {
  return (
    <Icon
      name="spinner"
      size={size}
      className="animate-spin text-sky-500"
      aria-label="Loading"
    />
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: IconName;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-2 px-6 py-10 text-center">
      <span className="grid size-9 place-items-center rounded-full bg-shell-200/70 text-shell-500 dark:bg-shell-800 dark:text-shell-400">
        <Icon name={icon} size={18} />
      </span>
      <p className="text-sm font-medium text-shell-700 dark:text-shell-200">
        {title}
      </p>
      {description && (
        <p className="max-w-52 text-xs leading-relaxed text-shell-500 dark:text-shell-400">
          {description}
        </p>
      )}
      {action}
    </div>
  );
}

export function ProgressBar({
  value,
  className,
}: {
  /** 0–1, or `null` for an indeterminate bar. */
  value: number | null;
  className?: string;
}) {
  const indeterminate = value === null;
  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={indeterminate ? undefined : Math.round(value * 100)}
      className={clsx(
        "h-1 overflow-hidden rounded-full bg-shell-200 dark:bg-shell-700",
        className,
      )}
    >
      <div
        className={clsx(
          "h-full rounded-full bg-sky-500",
          indeterminate && "progress-indeterminate",
        )}
        style={indeterminate ? undefined : { width: `${value * 100}%` }}
      />
    </div>
  );
}
