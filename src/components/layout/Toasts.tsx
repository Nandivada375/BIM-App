import { useEffect } from "react";
import clsx from "clsx";
import { useViewerStore } from "@/state/useViewerStore";
import { Icon } from "@/components/ui/Icon";

const DISMISS_AFTER = 8000;

export function Toasts() {
  const toasts = useViewerStore((state) => state.toasts);
  const dismissToast = useViewerStore((state) => state.dismissToast);

  useEffect(() => {
    if (toasts.length === 0) return;
    const timers = toasts.map((toast) =>
      window.setTimeout(() => dismissToast(toast.id), DISMISS_AFTER),
    );
    return () => timers.forEach(window.clearTimeout);
  }, [toasts, dismissToast]);

  if (toasts.length === 0) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none absolute bottom-4 right-4 z-20 flex w-80 flex-col gap-2"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={clsx(
            "panel pointer-events-auto flex animate-slide-up items-start gap-2 p-3 text-xs",
            toast.tone === "error" &&
              "border-rose-300/70 dark:border-rose-500/40",
          )}
        >
          <Icon
            name={toast.tone === "error" ? "warning" : "info"}
            size={15}
            className={clsx(
              "mt-px shrink-0",
              toast.tone === "error"
                ? "text-rose-500"
                : "text-sky-500",
            )}
          />
          <p className="min-w-0 flex-1 leading-relaxed text-shell-700 dark:text-shell-200">
            {toast.message}
          </p>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            aria-label="Dismiss"
            className="shrink-0 rounded p-0.5 text-shell-400 hover:text-shell-700 dark:hover:text-white"
          >
            <Icon name="close" size={13} />
          </button>
        </div>
      ))}
    </div>
  );
}
