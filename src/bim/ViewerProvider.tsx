import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useViewerStore } from "@/state/useViewerStore";
import { BimViewer } from "./viewer";

const ViewerContext = createContext<BimViewer | null>(null);

/**
 * Creates the single `BimViewer` instance and pipes its events into the store.
 *
 * The instance is created lazily in a ref so React 19's StrictMode double-mount
 * cannot produce two engines (and two WebGL contexts) for one canvas.
 */
export function ViewerProvider({ children }: { children: ReactNode }) {
  const viewerRef = useRef<BimViewer | null>(null);
  if (viewerRef.current === null) viewerRef.current = new BimViewer();
  const [viewer] = useState(viewerRef.current);
  const disposeTimer = useRef<number | null>(null);

  // A handle on the engine from the devtools console is worth a lot when
  // debugging camera, streaming or picking behaviour. Dev builds only.
  if (import.meta.env.DEV) {
    (window as Window & { viewer?: BimViewer }).viewer = viewer;
  }

  useEffect(() => {
    const store = useViewerStore.getState();
    const unsubscribers = [
      viewer.on("modelsChanged", store.setModels),
      viewer.on("selectionChanged", store.setSelection),
      viewer.on("propertiesChanged", store.setProperties),
      viewer.on("classificationsChanged", store.setClassifications),
      viewer.on("planesChanged", store.setPlaneCount),
      viewer.on("taskChanged", (task) =>
        store.setTask(
          task ? { id: task.id, label: task.label, progress: task.progress } : null,
        ),
      ),
      viewer.on("error", (message) => store.pushToast(message, "error")),
    ];
    return () => {
      for (const unsubscribe of unsubscribers) unsubscribe();
    };
  }, [viewer]);

  // Disposal is deferred by a tick so React's StrictMode unmount/remount cycle
  // — which runs both synchronously — cancels it instead of tearing down the
  // WebGL context the remounted viewport is about to reuse. A real unmount lets
  // the timeout fire.
  useEffect(() => {
    if (disposeTimer.current !== null) {
      clearTimeout(disposeTimer.current);
      disposeTimer.current = null;
    }
    return () => {
      disposeTimer.current = window.setTimeout(() => {
        disposeTimer.current = null;
        viewer.dispose();
        useViewerStore.getState().setReady(false);
      }, 0);
    };
  }, [viewer]);

  return (
    <ViewerContext.Provider value={viewer}>{children}</ViewerContext.Provider>
  );
}

export function useViewer() {
  const viewer = useContext(ViewerContext);
  if (!viewer) {
    throw new Error("useViewer must be used inside a <ViewerProvider>.");
  }
  return viewer;
}
