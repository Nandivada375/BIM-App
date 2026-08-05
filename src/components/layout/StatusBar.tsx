import { useViewerStore } from "@/state/useViewerStore";
import { useFrameStats } from "@/hooks/useFrameStats";
import { ProgressBar } from "@/components/ui/Feedback";
import { countItems, formatCount } from "@/lib/format";

export function StatusBar() {
  const ready = useViewerStore((state) => state.ready);
  const models = useViewerStore((state) => state.models);
  const selection = useViewerStore((state) => state.selection);
  const planeCount = useViewerStore((state) => state.planeCount);
  const task = useViewerStore((state) => state.task);
  const fps = useFrameStats(ready);

  const totalItems = models.reduce((sum, model) => sum + model.itemCount, 0);
  const selected = countItems(selection);

  return (
    <footer className="flex h-7 shrink-0 items-center gap-3 border-t border-shell-200 bg-white px-3 text-[11px] text-shell-500 dark:border-shell-800 dark:bg-shell-900 dark:text-shell-400">
      <span
        className={
          ready
            ? "text-emerald-600 dark:text-emerald-400"
            : "text-amber-600 dark:text-amber-400"
        }
      >
        ● {ready ? "Engine ready" : "Starting"}
      </span>

      <Separator />
      <span>
        {models.length} model{models.length === 1 ? "" : "s"}
      </span>
      <span>{formatCount(totalItems)} items</span>
      {selected > 0 && (
        <span className="text-sky-600 dark:text-sky-400">
          {formatCount(selected)} selected
        </span>
      )}
      {planeCount > 0 && (
        <span>
          {planeCount} section plane{planeCount === 1 ? "" : "s"}
        </span>
      )}

      <span className="flex-1" />

      {task && (
        <span className="flex min-w-40 items-center gap-2">
          <span className="truncate">{task.label}</span>
          <ProgressBar value={task.progress} className="w-20" />
        </span>
      )}
      {fps !== null && <span className="font-mono tabular-nums">{fps} fps</span>}
    </footer>
  );
}

function Separator() {
  return <span className="h-3 w-px bg-shell-200 dark:bg-shell-700" aria-hidden />;
}
