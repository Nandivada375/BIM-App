import clsx from "clsx";
import { useViewerStore, type PanelId } from "@/state/useViewerStore";
import { Icon, type IconName } from "@/components/ui/Icon";
import { ClassificationPanel } from "@/components/panels/ClassificationPanel";
import { ModelsPanel } from "@/components/panels/ModelsPanel";
import { SettingsPanel } from "@/components/panels/SettingsPanel";
import { SpatialTreePanel } from "@/components/panels/SpatialTreePanel";
import { ToolsPanel } from "@/components/panels/ToolsPanel";

const TABS: { id: PanelId; icon: IconName; label: string }[] = [
  { id: "models", icon: "layers", label: "Models" },
  { id: "structure", icon: "tree", label: "Structure" },
  { id: "classification", icon: "tag", label: "Groups" },
  { id: "tools", icon: "ruler", label: "Tools" },
  { id: "settings", icon: "settings", label: "Settings" },
];

const PANELS: Record<Exclude<PanelId, "properties">, () => React.JSX.Element> = {
  models: ModelsPanel,
  structure: SpatialTreePanel,
  classification: ClassificationPanel,
  tools: ToolsPanel,
  settings: SettingsPanel,
};

/** Icon rail plus the active panel. The rail stays visible when collapsed. */
export function SidePanel() {
  const activePanel = useViewerStore((state) => state.activePanel);
  const open = useViewerStore((state) => state.leftPanelOpen);
  const setActivePanel = useViewerStore((state) => state.setActivePanel);
  const toggleLeftPanel = useViewerStore((state) => state.toggleLeftPanel);

  const key = (activePanel === "properties" ? "models" : activePanel) as Exclude<
    PanelId,
    "properties"
  >;
  const Panel = PANELS[key];
  const active = TABS.find((tab) => tab.id === key);

  return (
    <div className="flex min-h-0 shrink-0">
      <nav
        aria-label="Panels"
        className="flex w-12 shrink-0 flex-col items-center gap-1 border-r border-shell-200 bg-white py-2 dark:border-shell-800 dark:bg-shell-900"
      >
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            title={tab.label}
            aria-label={tab.label}
            aria-current={open && key === tab.id ? "page" : undefined}
            onClick={() => {
              if (open && key === tab.id) toggleLeftPanel();
              else setActivePanel(tab.id);
            }}
            className={clsx(
              "grid size-9 place-items-center rounded-lg transition-colors",
              open && key === tab.id
                ? "bg-sky-500/15 text-sky-600 dark:text-sky-300"
                : "text-shell-500 hover:bg-shell-200/70 hover:text-shell-900 dark:text-shell-400 dark:hover:bg-shell-800 dark:hover:text-white",
            )}
          >
            <Icon name={tab.icon} size={18} />
          </button>
        ))}
      </nav>

      {open && (
        <aside className="flex w-72 min-w-0 flex-col border-r border-shell-200 bg-shell-50 dark:border-shell-800 dark:bg-shell-900/60">
          <div className="panel-header">{active?.label}</div>
          <Panel />
        </aside>
      )}
    </div>
  );
}
