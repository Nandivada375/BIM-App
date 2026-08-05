import { useState } from "react";
import { useViewer } from "@/bim/ViewerProvider";
import { prettifyCategory } from "@/bim/categories";
import type { PropertyRow } from "@/bim/types";
import { useViewerStore } from "@/state/useViewerStore";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/Feedback";
import { Icon } from "@/components/ui/Icon";
import { countItems } from "@/lib/format";

/** Attributes and property sets of the current selection. */
export function PropertiesPanel() {
  const viewer = useViewer();
  const properties = useViewerStore((state) => state.properties);
  const selection = useViewerStore((state) => state.selection);
  const selectedCount = countItems(selection);

  if (!properties) {
    return (
      <EmptyState
        icon="info"
        title="Nothing selected"
        description="Click an element in the viewport, or pick one from the structure tree."
      />
    );
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <header className="border-b border-shell-200 px-3 py-2.5 dark:border-shell-700/60">
        <p
          className="truncate text-sm font-semibold text-shell-800 dark:text-shell-100"
          title={properties.name}
        >
          {properties.name}
        </p>
        <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-shell-500 dark:text-shell-400">
          <span>{prettifyCategory(properties.category)}</span>
          <span aria-hidden>·</span>
          <span className="font-mono">#{properties.localId}</span>
          {selectedCount > 1 && (
            <>
              <span aria-hidden>·</span>
              <span>{selectedCount} selected</span>
            </>
          )}
        </p>
        {properties.guid && (
          <button
            type="button"
            onClick={() => void navigator.clipboard?.writeText(properties.guid!)}
            className="mt-1.5 flex max-w-full items-center gap-1 rounded bg-shell-200/70 px-1.5 py-0.5 font-mono text-[10px] text-shell-600 hover:bg-shell-200 dark:bg-shell-800 dark:text-shell-300"
            title="Copy the IFC GlobalId"
          >
            <span className="truncate">{properties.guid}</span>
            <Icon name="tag" size={10} className="shrink-0" />
          </button>
        )}
        <div className="mt-2 flex gap-0.5">
          <Button
            size="sm"
            icon="target"
            title="Zoom to selection"
            onClick={() => void viewer.fitToSelection()}
          />
          <Button
            size="sm"
            icon="crosshair"
            title="Isolate selection"
            onClick={() => void viewer.isolateSelection()}
          />
          <Button
            size="sm"
            icon="eyeOff"
            title="Hide selection"
            onClick={() => void viewer.hideSelection()}
          />
          <span className="flex-1" />
          <Button
            size="sm"
            icon="close"
            title="Clear selection"
            onClick={() => void viewer.clearSelection()}
          />
        </div>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto">
        <Section title="Attributes" defaultOpen rows={properties.attributes} />
        {properties.groups.map((group) => (
          <Section key={group.name} title={group.name} rows={group.rows} />
        ))}
        {properties.groups.length === 0 && (
          <p className="px-3 py-4 text-xs text-shell-500 dark:text-shell-400">
            This element has no property sets.
          </p>
        )}
      </div>
    </div>
  );
}

function Section({
  title,
  rows,
  defaultOpen = false,
}: {
  title: string;
  rows: PropertyRow[];
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  if (rows.length === 0) return null;

  return (
    <section className="border-b border-shell-200 last:border-0 dark:border-shell-700/60">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="flex w-full items-center gap-1.5 px-2.5 py-2 text-left hover:bg-shell-200/50 dark:hover:bg-shell-800/70"
      >
        <Icon
          name={open ? "chevronDown" : "chevronRight"}
          size={12}
          className="text-shell-400"
        />
        <span className="min-w-0 flex-1 truncate text-xs font-semibold text-shell-700 dark:text-shell-200">
          {title}
        </span>
        <span className="font-mono text-[10px] text-shell-400">{rows.length}</span>
      </button>

      {open && (
        <dl className="pb-1.5">
          {rows.map((row) => (
            <div
              key={row.name}
              className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-2 px-3 py-1 odd:bg-shell-100/60 dark:odd:bg-shell-800/40"
            >
              <dt
                className="truncate text-[11px] text-shell-500 dark:text-shell-400"
                title={row.name}
              >
                {row.name}
              </dt>
              <dd
                className="break-words text-[11px] text-shell-800 dark:text-shell-100"
                title={row.value}
              >
                {row.value}
              </dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  );
}
