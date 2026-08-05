import { useMemo, useState } from "react";
import clsx from "clsx";
import { useViewer } from "@/bim/ViewerProvider";
import { prettifyCategory } from "@/bim/categories";
import type { ClassificationSystem } from "@/bim/types";
import { useViewerStore } from "@/state/useViewerStore";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/Feedback";
import { Icon } from "@/components/ui/Icon";
import { formatCount } from "@/lib/format";

const SYSTEMS: { id: ClassificationSystem; label: string }[] = [
  { id: "categories", label: "Category" },
  { id: "storeys", label: "Storey" },
];

/**
 * Groups produced by the `Classifier` — every IFC category and every building
 * storey. Each group can be selected, isolated or hidden in one click, which is
 * how most review work actually starts ("show me only the walls on level 2").
 */
export function ClassificationPanel() {
  const viewer = useViewer();
  const classifications = useViewerStore((state) => state.classifications);
  const models = useViewerStore((state) => state.models);
  const [system, setSystem] = useState<ClassificationSystem>("categories");
  const [query, setQuery] = useState("");

  const groups = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return classifications
      .filter((group) => group.system === system)
      .filter(
        (group) =>
          !needle ||
          group.name.toLowerCase().includes(needle) ||
          prettifyCategory(group.name).toLowerCase().includes(needle),
      );
  }, [classifications, system, query]);

  const act = async (
    name: string,
    action: "select" | "isolate" | "hide",
  ) => {
    const items = await viewer.findClassification(system, name);
    if (action === "select") {
      await viewer.select(items, true);
      return;
    }
    await viewer.select(items);
    if (action === "isolate") await viewer.isolateSelection();
    else await viewer.hideSelection();
  };

  if (models.length === 0) {
    return (
      <EmptyState
        icon="tag"
        title="No classifications"
        description="Categories and storeys are computed automatically when a model loads."
      />
    );
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="space-y-2 border-b border-shell-200 p-2 dark:border-shell-700/60">
        <div className="flex gap-0.5 rounded-lg bg-shell-200/70 p-0.5 dark:bg-shell-800">
          {SYSTEMS.map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() => setSystem(option.id)}
              aria-pressed={system === option.id}
              className={clsx(
                "flex-1 rounded-md px-2 py-1 text-xs font-medium transition-colors",
                system === option.id
                  ? "bg-white text-shell-900 shadow-sm dark:bg-shell-600 dark:text-white"
                  : "text-shell-600 hover:text-shell-900 dark:text-shell-300 dark:hover:text-white",
              )}
            >
              {option.label}
            </button>
          ))}
        </div>

        <div className="relative">
          <Icon
            name="search"
            size={14}
            className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 text-shell-400"
          />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Filter groups"
            aria-label="Filter classification groups"
            className="h-8 w-full rounded-lg border border-shell-200 bg-white pl-7 pr-2 text-xs text-shell-800 placeholder:text-shell-400 dark:border-shell-700 dark:bg-shell-800 dark:text-shell-100"
          />
        </div>
      </div>

      {groups.length === 0 ? (
        <p className="px-3 py-6 text-center text-xs text-shell-500">
          No groups in this system.
        </p>
      ) : (
        <ul className="min-h-0 flex-1 overflow-y-auto p-1">
          {groups.map((group) => (
            <li
              key={`${group.system}:${group.name}`}
              className="group flex h-8 items-center gap-1 rounded-lg px-2 hover:bg-shell-200/60 dark:hover:bg-shell-800"
            >
              <button
                type="button"
                onClick={() => void act(group.name, "select")}
                className="flex min-w-0 flex-1 items-baseline gap-2 text-left"
                title={`Select every ${prettifyCategory(group.name)}`}
              >
                <span className="truncate text-xs text-shell-700 dark:text-shell-200">
                  {system === "categories"
                    ? prettifyCategory(group.name)
                    : group.name}
                </span>
                <span className="shrink-0 font-mono text-[10px] text-shell-400">
                  {formatCount(group.count)}
                </span>
              </button>

              <span className="flex shrink-0 items-center opacity-0 transition-opacity focus-within:opacity-100 group-hover:opacity-100">
                <Button
                  size="sm"
                  icon="crosshair"
                  title="Isolate this group"
                  onClick={() => void act(group.name, "isolate")}
                />
                <Button
                  size="sm"
                  icon="eyeOff"
                  title="Hide this group"
                  onClick={() => void act(group.name, "hide")}
                />
              </span>
            </li>
          ))}
        </ul>
      )}

      <div className="border-t border-shell-200 p-2 dark:border-shell-700/60">
        <Button
          size="sm"
          variant="outline"
          icon="eye"
          className="w-full"
          onClick={() => void viewer.showAll()}
        >
          Show everything
        </Button>
      </div>
    </div>
  );
}
