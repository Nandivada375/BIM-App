import { useRef } from "react";
import { useViewer } from "@/bim/ViewerProvider";
import { useViewerStore } from "@/state/useViewerStore";
import { Button } from "@/components/ui/Button";
import { SUPPORTED_EXTENSIONS } from "@/bim/constants";

/**
 * The floating toolbar over the canvas: everything here acts on the current
 * view or selection, so it stays within reach of the model instead of being
 * buried in a side panel.
 */
export function ViewportHud({
  onOpenFiles,
}: {
  onOpenFiles: (files: FileList) => void;
}) {
  const viewer = useViewer();
  const inputRef = useRef<HTMLInputElement>(null);

  const models = useViewerStore((state) => state.models);
  const selection = useViewerStore((state) => state.selection);
  const measurementTool = useViewerStore((state) => state.measurementTool);
  const clippingEnabled = useViewerStore((state) => state.clippingEnabled);
  const setMeasurementTool = useViewerStore((state) => state.setMeasurementTool);
  const setClippingEnabled = useViewerStore((state) => state.setClippingEnabled);

  const hasModels = models.length > 0;
  const hasSelection = Object.values(selection).some((ids) => ids.size > 0);

  const toggleMeasurement = (tool: "length" | "area") => {
    const next = measurementTool === tool ? "none" : tool;
    setMeasurementTool(next);
    viewer.setMeasurementTool(next);
    if (next !== "none" && clippingEnabled) {
      setClippingEnabled(false);
      viewer.setClippingEnabled(false);
    }
  };

  const toggleClipping = () => {
    const next = !clippingEnabled;
    setClippingEnabled(next);
    viewer.setClippingEnabled(next);
    if (next && measurementTool !== "none") {
      setMeasurementTool("none");
      viewer.setMeasurementTool("none");
    }
  };

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        multiple
        accept={SUPPORTED_EXTENSIONS.join(",")}
        className="sr-only"
        onChange={(event) => {
          if (event.target.files?.length) onOpenFiles(event.target.files);
          event.target.value = "";
        }}
      />

      <div className="panel absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-0.5 p-1">
        <Button
          icon="upload"
          size="sm"
          variant="primary"
          onClick={() => inputRef.current?.click()}
          title="Open an IFC or fragments file"
        >
          Open
        </Button>

        <Divider />

        <Button
          icon="target"
          size="sm"
          disabled={!hasModels}
          onClick={() => void viewer.fitToSelection()}
          title={hasSelection ? "Zoom to selection (F)" : "Zoom to extents (F)"}
        />
        <Button
          icon="crosshair"
          size="sm"
          disabled={!hasSelection}
          onClick={() => void viewer.isolateSelection()}
          title="Isolate selection (I)"
        />
        <Button
          icon="eyeOff"
          size="sm"
          disabled={!hasSelection}
          onClick={() => void viewer.hideSelection()}
          title="Hide selection (H)"
        />
        <Button
          icon="eye"
          size="sm"
          disabled={!hasModels}
          onClick={() => void viewer.showAll()}
          title="Show everything (Shift+H)"
        />

        <Divider />

        <Button
          icon="ruler"
          size="sm"
          disabled={!hasModels}
          active={measurementTool === "length"}
          onClick={() => toggleMeasurement("length")}
          title="Measure length — click two points"
        />
        <Button
          icon="box"
          size="sm"
          disabled={!hasModels}
          active={measurementTool === "area"}
          onClick={() => toggleMeasurement("area")}
          title="Measure area — click points, double-click to close"
        />
        <Button
          icon="slice"
          size="sm"
          disabled={!hasModels}
          active={clippingEnabled}
          onClick={toggleClipping}
          title="Section planes — double-click a surface to cut"
        />
      </div>

      {measurementTool !== "none" && (
        <Hint>
          {measurementTool === "length"
            ? "Click two points to measure. Esc cancels."
            : "Click points to outline an area, double-click to close it."}
        </Hint>
      )}
      {clippingEnabled && (
        <Hint>
          Double-click a surface to add a section plane. Delete removes the one
          under the cursor.
        </Hint>
      )}
    </>
  );
}

function Divider() {
  return <span className="mx-1 h-5 w-px bg-shell-200 dark:bg-shell-700" />;
}

function Hint({ children }: { children: React.ReactNode }) {
  return (
    <p className="pointer-events-none absolute bottom-16 left-1/2 max-w-sm -translate-x-1/2 animate-slide-up rounded-full bg-shell-900/85 px-3 py-1.5 text-center text-xs text-white shadow-lg dark:bg-shell-800/90">
      {children}
    </p>
  );
}
