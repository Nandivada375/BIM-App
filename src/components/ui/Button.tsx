import clsx from "clsx";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Icon, type IconName } from "./Icon";

type Variant = "primary" | "ghost" | "outline" | "danger";
type Size = "sm" | "md";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  icon?: IconName;
  /** Renders the pressed state and sets `aria-pressed` for toggle buttons. */
  active?: boolean;
  children?: ReactNode;
}

const variants: Record<Variant, string> = {
  primary:
    "bg-sky-500 text-white hover:bg-sky-400 active:bg-sky-600 disabled:bg-sky-500/40",
  ghost:
    "text-shell-600 hover:bg-shell-200/70 hover:text-shell-900 dark:text-shell-300 dark:hover:bg-shell-700/60 dark:hover:text-white",
  outline:
    "border border-shell-300 text-shell-700 hover:bg-shell-100 dark:border-shell-600 dark:text-shell-200 dark:hover:bg-shell-700/60",
  danger:
    "text-rose-600 hover:bg-rose-500/10 dark:text-rose-400 dark:hover:bg-rose-500/15",
};

const sizes: Record<Size, string> = {
  sm: "h-7 gap-1.5 px-2 text-xs",
  md: "h-9 gap-2 px-3 text-sm",
};

export function Button({
  variant = "ghost",
  size = "md",
  icon,
  active = false,
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type="button"
      aria-pressed={active || undefined}
      className={clsx(
        "inline-flex shrink-0 items-center justify-center rounded-lg font-medium transition-colors",
        "disabled:cursor-not-allowed disabled:opacity-45",
        variants[variant],
        sizes[size],
        active &&
          "bg-sky-500/15 text-sky-600 hover:bg-sky-500/20 hover:text-sky-600 dark:bg-sky-400/15 dark:text-sky-300 dark:hover:text-sky-200",
        !children && (size === "sm" ? "w-7 px-0" : "w-9 px-0"),
        className,
      )}
      {...props}
    >
      {icon && <Icon name={icon} size={size === "sm" ? 14 : 16} />}
      {children}
    </button>
  );
}
