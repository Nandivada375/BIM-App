import { useViewer } from "@/bim/ViewerProvider";
import { useViewerStore } from "@/state/useViewerStore";
import { Button } from "@/components/ui/Button";
import { SegmentedControl, SettingsGroup } from "@/components/ui/Field";
import { CAMERA_ORIENTATIONS } from "@/bim/constants";

/** Camera, sectioning and measurement — the tools that act on the view. */
export function ToolsPanel() {
  const viewer = useViewer();
  const settings = useViewerStore((state) => state.settings);
  const patchSettings = useViewerStore((state) => state.patchSettings);
  const measurementTool = useViewerStore((state) => state.measurementTool);
  const setMeasurementTool = useViewerStore((state) => state.setMeasurementTool);
  const clippingEnabled = useViewerStore((state) => state.clippingEnabled);
  const setClippingEnabled = useViewerStore((state) => state.setClippingEnabled);
  const planeCount = useViewerStore((state) => state.planeCount);
  const hasModels = useViewerStore((state) => state.models.length > 0);

  return (
    <div className="min-h-0 flex-1 overflow-y-auto">
      <SettingsGroup title="Camera">
        <SegmentedControl
          label="Projection"
          value={settings.projection}
          options={[
            { value: "Perspective", label: "Perspective" },
            { value: "Orthographic", label: "Orthographic" },
          ]}
          onChange={(projection) => {
            patchSettings({ projection });
            void viewer.setProjection(projection);
          }}
        />
        <SegmentedControl
          label="Navigation"
          value={settings.navigation}
          options={[
            { value: "Orbit", label: "Orbit" },
            { value: "FirstPerson", label: "Walk" },
            { value: "Plan", label: "Plan" },
          ]}
          onChange={(navigation) => {
            patchSettings({ navigation });
            viewer.setNavigationMode(navigation);
          }}
        />
        <div className="grid grid-cols-3 gap-1 pt-1">
          {CAMERA_ORIENTATIONS.map((orientation) => (
            <Button
              key={orientation}
              size="sm"
              variant="outline"
              disabled={!hasModels}
              className="capitalize"
              onClick={() => void viewer.orient(orientation)}
            >
              {orientation}
            </Button>
          ))}
        </div>
        <Button
          size="sm"
          variant="outline"
          icon="target"
          disabled={!hasModels}
          className="mt-1 w-full"
          onClick={() => void viewer.fitToAll()}
        >
          Zoom to extents
        </Button>
      </SettingsGroup>

      <SettingsGroup title="Sections">
        <p className="mb-2 text-xs leading-relaxed text-shell-500 dark:text-shell-400">
          With sectioning on, double-click any surface in the viewport to cut
          through it. Drag the arrow to move the plane, press Delete to remove
          the one under the cursor.
        </p>
        <Button
          size="sm"
          icon="slice"
          variant={clippingEnabled ? "primary" : "outline"}
          disabled={!hasModels}
          className="w-full"
          onClick={() => {
            const next = !clippingEnabled;
            setClippingEnabled(next);
            viewer.setClippingEnabled(next);
            if (next && measurementTool !== "none") {
              setMeasurementTool("none");
              viewer.setMeasurementTool("none");
            }
          }}
        >
          {clippingEnabled ? "Sectioning on" : "Enable sectioning"}
        </Button>
        <Button
          size="sm"
          variant="outline"
          icon="trash"
          disabled={planeCount === 0}
          className="mt-1 w-full"
          onClick={() => viewer.deleteAllPlanes()}
        >
          Remove {planeCount || "all"} plane{planeCount === 1 ? "" : "s"}
        </Button>
      </SettingsGroup>

      <SettingsGroup title="Measurements">
        <div className="grid grid-cols-2 gap-1">
          <Button
            size="sm"
            icon="ruler"
            variant="outline"
            disabled={!hasModels}
            active={measurementTool === "length"}
            onClick={() => {
              const next = measurementTool === "length" ? "none" : "length";
              setMeasurementTool(next);
              viewer.setMeasurementTool(next);
            }}
          >
            Length
          </Button>
          <Button
            size="sm"
            icon="box"
            variant="outline"
            disabled={!hasModels}
            active={measurementTool === "area"}
            onClick={() => {
              const next = measurementTool === "area" ? "none" : "area";
              setMeasurementTool(next);
              viewer.setMeasurementTool(next);
            }}
          >
            Area
          </Button>
        </div>
        <Button
          size="sm"
          variant="outline"
          icon="trash"
          className="mt-1 w-full"
          onClick={() => viewer.clearMeasurements()}
        >
          Clear measurements
        </Button>
      </SettingsGroup>
    </div>
  );
}
