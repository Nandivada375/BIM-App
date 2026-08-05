import { setTheme, useTheme } from "@/state/useTheme";
import { useViewerStore } from "@/state/useViewerStore";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";

export function TopBar() {
  const theme = useTheme();
  const models = useViewerStore((state) => state.models);
  const leftPanelOpen = useViewerStore((state) => state.leftPanelOpen);
  const rightPanelOpen = useViewerStore((state) => state.rightPanelOpen);
  const toggleLeftPanel = useViewerStore((state) => state.toggleLeftPanel);
  const toggleRightPanel = useViewerStore((state) => state.toggleRightPanel);

  return (
    <header className="flex h-12 shrink-0 items-center gap-2 border-b border-shell-200 bg-white px-2.5 dark:border-shell-800 dark:bg-shell-900">
      <Button
        icon={leftPanelOpen ? "chevronLeft" : "chevronRight"}
        size="sm"
        title={leftPanelOpen ? "Collapse the side panel" : "Expand the side panel"}
        onClick={toggleLeftPanel}
      />

      <div className="flex min-w-0 items-center gap-2">
        <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-sky-500 text-white">
          <Icon name="cube" size={16} />
        </span>
        <div className="min-w-0">
          <h1 className="truncate text-sm font-semibold leading-tight">
            Open BIM Viewer
          </h1>
          <p className="truncate text-[11px] leading-tight text-shell-500 dark:text-shell-400">
            {models.length === 0
              ? "ThatOpen fragments engine"
              : models.map((model) => model.name).join(" · ")}
          </p>
        </div>
      </div>

      <span className="flex-1" />

      <Button
        icon={theme === "dark" ? "sun" : "moon"}
        size="sm"
        title={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
        onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
      />
      <a
        href="https://github.com/ThatOpen/engine_components"
        target="_blank"
        rel="noreferrer noopener"
        className="hidden h-7 items-center rounded-lg px-2 text-xs font-medium text-shell-500 transition-colors hover:bg-shell-200/70 hover:text-shell-900 sm:inline-flex dark:text-shell-400 dark:hover:bg-shell-700/60 dark:hover:text-white"
      >
        ThatOpen docs
      </a>
      <Button
        icon={rightPanelOpen ? "chevronRight" : "chevronLeft"}
        size="sm"
        title={
          rightPanelOpen ? "Collapse the properties panel" : "Expand the properties panel"
        }
        onClick={toggleRightPanel}
      />
    </header>
  );
}
