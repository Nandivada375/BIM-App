import { useViewer } from "@/bim/ViewerProvider";
import { useViewerStore } from "@/state/useViewerStore";
import type { CameraOrientation } from "@/bim/constants";

/**
 * A flattened view cube: the six axis-aligned views laid out as a cross so the
 * spatial relationship stays obvious without a second WebGL context.
 */
const LAYOUT: ({ id: CameraOrientation; label: string } | null)[] = [
  null,
  { id: "top", label: "T" },
  null,
  { id: "left", label: "L" },
  { id: "front", label: "F" },
  { id: "right", label: "R" },
  null,
  { id: "bottom", label: "Bo" },
  { id: "back", label: "Ba" },
];

const TITLES: Record<CameraOrientation, string> = {
  top: "Top view",
  bottom: "Bottom view",
  front: "Front view",
  back: "Back view",
  left: "Left view",
  right: "Right view",
};

export function ViewCube() {
  const viewer = useViewer();
  const hasModels = useViewerStore((state) => state.models.length > 0);

  return (
    <div
      className="panel absolute right-4 top-4 grid grid-cols-3 gap-0.5 p-1"
      role="group"
      aria-label="Camera orientation"
    >
      {LAYOUT.map((cell, index) =>
        cell ? (
          <button
            key={cell.id}
            type="button"
            title={TITLES[cell.id]}
            aria-label={TITLES[cell.id]}
            disabled={!hasModels}
            onClick={() => void viewer.orient(cell.id)}
            className="size-7 rounded-md text-[11px] font-semibold text-shell-600 transition-colors hover:bg-sky-500/15 hover:text-sky-600 disabled:opacity-35 disabled:hover:bg-transparent disabled:hover:text-shell-600 dark:text-shell-300 dark:hover:text-sky-300"
          >
            {cell.label}
          </button>
        ) : (
          <span key={`gap-${index}`} className="size-7" />
        ),
      )}
    </div>
  );
}
