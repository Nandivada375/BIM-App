import { ViewerProvider } from "@/bim/ViewerProvider";
import { useKeyboardShortcuts } from "@/hooks/useKeyboardShortcuts";
import { useViewerStore } from "@/state/useViewerStore";
import { SidePanel } from "@/components/layout/SidePanel";
import { StatusBar } from "@/components/layout/StatusBar";
import { Toasts } from "@/components/layout/Toasts";
import { TopBar } from "@/components/layout/TopBar";
import { PropertiesPanel } from "@/components/panels/PropertiesPanel";
import { Viewport } from "@/components/viewport/Viewport";

export default function App() {
  return (
    <ViewerProvider>
      <Workspace />
    </ViewerProvider>
  );
}

function Workspace() {
  useKeyboardShortcuts();
  const rightPanelOpen = useViewerStore((state) => state.rightPanelOpen);

  return (
    <div className="flex h-full flex-col">
      <TopBar />

      <div className="flex min-h-0 flex-1">
        <SidePanel />

        <main className="relative flex min-w-0 flex-1 flex-col">
          <Viewport />
          <Toasts />
        </main>

        {rightPanelOpen && (
          <aside className="flex w-80 shrink-0 flex-col border-l border-shell-200 bg-shell-50 dark:border-shell-800 dark:bg-shell-900/60">
            <div className="panel-header">Properties</div>
            <PropertiesPanel />
          </aside>
        )}
      </div>

      <StatusBar />
    </div>
  );
}
