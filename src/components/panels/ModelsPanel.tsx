import { useRef } from "react";
import { useViewer } from "@/bim/ViewerProvider";
import { useViewerStore } from "@/state/useViewerStore";
import { SUPPORTED_EXTENSIONS } from "@/bim/constants";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/Feedback";
import { Icon } from "@/components/ui/Icon";
import { formatBytes, formatCount } from "@/lib/format";

export function ModelsPanel() {
  const viewer = useViewer();
  const models = useViewerStore((state) => state.models);
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <input
        ref={inputRef}
        type="file"
        multiple
        accept={SUPPORTED_EXTENSIONS.join(",")}
        className="sr-only"
        onChange={async (event) => {
          const files = Array.from(event.target.files ?? []);
          event.target.value = "";
          for (const file of files) await viewer.loadFile(file);
        }}
      />

      {models.length === 0 ? (
        <EmptyState
          icon="cube"
          title="No models loaded"
          description="Open an IFC file to convert it to fragments, or a .frag file for an instant load."
          action={
            <Button
              icon="upload"
              size="sm"
              variant="primary"
              className="mt-1"
              onClick={() => inputRef.current?.click()}
            >
              Open a file
            </Button>
          }
        />
      ) : (
        <>
          <ul className="min-h-0 flex-1 overflow-y-auto p-2">
            {models.map((model) => (
              <li
                key={model.id}
                className="group mb-1.5 rounded-lg border border-shell-200 bg-white/60 p-2.5 last:mb-0 dark:border-shell-700/60 dark:bg-shell-800/50"
              >
                <div className="flex items-start gap-2">
                  <Icon
                    name="file"
                    size={15}
                    className="mt-0.5 shrink-0 text-sky-500"
                  />
                  <div className="min-w-0 flex-1">
                    <p
                      className="truncate text-sm font-medium text-shell-800 dark:text-shell-100"
                      title={model.name}
                    >
                      {model.name}
                    </p>
                    <p className="mt-0.5 text-[11px] text-shell-500 dark:text-shell-400">
                      {formatCount(model.itemCount)} items ·{" "}
                      {model.categoryCount} categories
                      {model.size > 0 && ` · ${formatBytes(model.size)}`}
                    </p>
                  </div>
                  <span
                    className="shrink-0 rounded bg-shell-200/80 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-shell-600 dark:bg-shell-700 dark:text-shell-300"
                    title={
                      model.source === "ifc"
                        ? "Converted from IFC in this session"
                        : "Loaded from a fragments file"
                    }
                  >
                    {model.source}
                  </span>
                </div>

                <div className="mt-2 flex items-center gap-0.5">
                  <Button
                    size="sm"
                    icon={model.visible ? "eye" : "eyeOff"}
                    active={!model.visible}
                    title={model.visible ? "Hide model" : "Show model"}
                    onClick={() =>
                      void viewer.setModelVisible(model.id, !model.visible)
                    }
                  />
                  <Button
                    size="sm"
                    icon="target"
                    title="Zoom to model"
                    onClick={() => void viewer.fitToModel(model.id)}
                  />
                  <Button
                    size="sm"
                    icon="download"
                    title="Export as .frag — reopens without re-parsing the IFC"
                    onClick={() => void viewer.exportFragments(model.id)}
                  />
                  <span className="flex-1" />
                  <Button
                    size="sm"
                    icon="trash"
                    variant="danger"
                    title="Remove model"
                    onClick={() => void viewer.removeModel(model.id)}
                  />
                </div>
              </li>
            ))}
          </ul>

          <div className="border-t border-shell-200 p-2 dark:border-shell-700/60">
            <Button
              icon="plus"
              size="sm"
              variant="outline"
              className="w-full"
              onClick={() => inputRef.current?.click()}
            >
              Add another model
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
