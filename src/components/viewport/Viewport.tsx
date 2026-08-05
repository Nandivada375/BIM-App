import { useCallback, useEffect, useRef, useState } from "react";
import clsx from "clsx";
import { useViewer } from "@/bim/ViewerProvider";
import { useTheme } from "@/state/useTheme";
import { useViewerStore } from "@/state/useViewerStore";
import { Icon } from "@/components/ui/Icon";
import { Spinner } from "@/components/ui/Feedback";
import { ViewCube } from "./ViewCube";
import { ViewportHud } from "./ViewportHud";

/** Pointer travel (px) above which a click is treated as a camera drag. */
const DRAG_THRESHOLD_PX = 4;

/**
 * Hosts the WebGL canvas. This is the only component that talks to the engine
 * imperatively; everything below it is driven by the store.
 */
export function Viewport() {
  const viewer = useViewer();
  const theme = useTheme();
  const containerRef = useRef<HTMLDivElement>(null);
  const ready = useViewerStore((state) => state.ready);
  const measurementTool = useViewerStore((state) => state.measurementTool);
  const [dragging, setDragging] = useState(false);
  const [bootError, setBootError] = useState<string | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    let cancelled = false;

    viewer
      .init(container, theme)
      .then(() => {
        if (!cancelled) useViewerStore.getState().setReady(true);
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        setBootError(
          error instanceof Error ? error.message : "Failed to start the viewer.",
        );
      });

    return () => {
      cancelled = true;
    };
    // The viewer must boot exactly once; the theme is applied separately below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewer]);

  useEffect(() => {
    if (ready) viewer.applyTheme(theme);
  }, [viewer, theme, ready]);

  const openFiles = useCallback(
    async (files: FileList | File[]) => {
      for (const file of Array.from(files)) {
        await viewer.loadFile(file);
      }
    },
    [viewer],
  );

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();
      setDragging(false);
      if (event.dataTransfer.files.length) void openFiles(event.dataTransfer.files);
    },
    [openFiles],
  );

  // A measurement tool consumes clicks that would otherwise select an element.
  // Orbiting the camera also ends in a click event, so a pointer that travelled
  // more than a few pixels is treated as a drag and ignored — the same trick the
  // engine's highlighter uses for selection.
  const pointerDownAt = useRef<{ x: number; y: number } | null>(null);

  const onPointerDown = useCallback((event: React.PointerEvent) => {
    pointerDownAt.current = { x: event.clientX, y: event.clientY };
  }, []);

  const onClick = useCallback(
    (event: React.MouseEvent) => {
      if (measurementTool === "none") return;
      const start = pointerDownAt.current;
      pointerDownAt.current = null;
      if (!start) return;
      const travelled = Math.hypot(
        event.clientX - start.x,
        event.clientY - start.y,
      );
      if (travelled > DRAG_THRESHOLD_PX) return;
      viewer.measurementClick();
    },
    [viewer, measurementTool],
  );

  const onDoubleClick = useCallback(() => {
    if (measurementTool !== "none") viewer.measurementEnd();
  }, [viewer, measurementTool]);

  return (
    <div className="relative min-h-0 flex-1">
      <div
        ref={containerRef}
        onPointerDown={onPointerDown}
        onClick={onClick}
        onDoubleClick={onDoubleClick}
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={(event) => {
          if (event.currentTarget.contains(event.relatedTarget as Node)) return;
          setDragging(false);
        }}
        onDrop={onDrop}
        className={clsx(
          "absolute inset-0 overflow-hidden",
          measurementTool !== "none" && "cursor-crosshair",
        )}
      />

      {ready && (
        <>
          <ViewportHud onOpenFiles={openFiles} />
          <ViewCube />
        </>
      )}

      {!ready && !bootError && (
        <div className="pointer-events-none absolute inset-0 grid place-items-center">
          <div className="flex items-center gap-2 text-sm text-shell-500 dark:text-shell-400">
            <Spinner />
            Starting the fragments engine…
          </div>
        </div>
      )}

      {bootError && (
        <div className="absolute inset-0 grid place-items-center p-6">
          <div className="panel max-w-sm p-4 text-center">
            <Icon
              name="warning"
              size={20}
              className="mx-auto mb-2 text-rose-500"
            />
            <p className="text-sm font-medium">The viewer could not start</p>
            <p className="mt-1 text-xs text-shell-500 dark:text-shell-400">
              {bootError}
            </p>
          </div>
        </div>
      )}

      {dragging && (
        <div className="pointer-events-none absolute inset-3 grid animate-fade-in place-items-center rounded-xl border-2 border-dashed border-sky-400/80 bg-sky-500/10 backdrop-blur-[1px]">
          <div className="flex items-center gap-2 rounded-lg bg-sky-500 px-3 py-2 text-sm font-medium text-white shadow-lg">
            <Icon name="upload" size={16} />
            Drop to open .ifc or .frag
          </div>
        </div>
      )}
    </div>
  );
}
