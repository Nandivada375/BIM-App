import { useEffect } from "react";
import { useViewer } from "@/bim/ViewerProvider";
import { useViewerStore } from "@/state/useViewerStore";

function isTypingTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false;
  return (
    target.isContentEditable ||
    ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)
  );
}

/** App-level shortcuts. Engine-owned keys (Delete on a plane) live in the viewer. */
export function useKeyboardShortcuts() {
  const viewer = useViewer();

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (isTypingTarget(event.target)) return;

      const store = useViewerStore.getState();

      switch (event.key) {
        case "f":
        case "F":
          void viewer.fitToSelection();
          break;
        case "i":
        case "I":
          void viewer.isolateSelection();
          break;
        case "h":
          void viewer.hideSelection();
          break;
        case "H":
          void viewer.showAll();
          break;
        case "Escape":
          if (store.measurementTool !== "none") {
            store.setMeasurementTool("none");
            viewer.setMeasurementTool("none");
          } else if (store.clippingEnabled) {
            store.setClippingEnabled(false);
            viewer.setClippingEnabled(false);
          } else {
            void viewer.clearSelection();
          }
          break;
        default:
          return;
      }
      event.preventDefault();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [viewer]);
}
