import { useViewer } from "@/bim/ViewerProvider";
import { setTheme, useTheme } from "@/state/useTheme";
import { useViewerStore } from "@/state/useViewerStore";
import { SegmentedControl, SettingsGroup, Slider, Toggle } from "@/components/ui/Field";

/** Rendering and streaming settings — the knobs that trade quality for speed. */
export function SettingsPanel() {
  const viewer = useViewer();
  const theme = useTheme();
  const settings = useViewerStore((state) => state.settings);
  const patchSettings = useViewerStore((state) => state.patchSettings);

  return (
    <div className="min-h-0 flex-1 overflow-y-auto">
      <SettingsGroup title="Appearance">
        <SegmentedControl
          label="Theme"
          value={theme}
          options={[
            { value: "dark", label: "Dark" },
            { value: "light", label: "Light" },
          ]}
          onChange={setTheme}
        />
        <Toggle
          label="Ground grid"
          checked={settings.grid}
          onChange={(grid) => {
            patchSettings({ grid });
            viewer.setGridVisible(grid);
          }}
        />
      </SettingsGroup>

      <SettingsGroup title="Rendering">
        <Toggle
          label="Ambient occlusion"
          hint="Adds contact shadows so untextured geometry reads as solid."
          checked={settings.postproduction}
          onChange={(postproduction) => {
            patchSettings({ postproduction });
            viewer.setPostproductionEnabled(postproduction);
          }}
        />
        <Toggle
          label="Outlines"
          hint="Draws edges over surfaces, closer to a technical drawing."
          checked={settings.edges}
          onChange={(edges) => {
            patchSettings({ edges });
            viewer.setEdgesEnabled(edges);
          }}
        />
      </SettingsGroup>

      <SettingsGroup title="Streaming">
        <Slider
          label="Graphics quality"
          value={settings.graphicsQuality}
          min={0.1}
          max={1}
          step={0.05}
          format={(value) => `${Math.round(value * 100)}%`}
          onChange={(graphicsQuality) => {
            patchSettings({ graphicsQuality });
            viewer.setGraphicsQuality(graphicsQuality);
          }}
        />
        <p className="-mt-0.5 mb-1 text-xs leading-relaxed text-shell-500 dark:text-shell-400">
          Fragments streams geometry based on the camera. Lower quality loads
          coarser tiles, which is the fastest way to make a very large model
          navigable.
        </p>
        <Toggle
          label="Freeze streaming"
          hint="Stops loading new detail — useful while presenting a fixed view."
          checked={settings.streamingFrozen}
          onChange={(streamingFrozen) => {
            patchSettings({ streamingFrozen });
            viewer.setStreamingFrozen(streamingFrozen);
          }}
        />
      </SettingsGroup>

      <SettingsGroup title="Keyboard">
        <dl className="space-y-1 text-xs">
          {[
            ["F", "Zoom to selection"],
            ["I", "Isolate selection"],
            ["H", "Hide selection"],
            ["Shift + H", "Show everything"],
            ["Ctrl + click", "Add to selection"],
            ["Esc", "Clear selection / cancel tool"],
            ["Delete", "Remove section plane under cursor"],
          ].map(([keys, description]) => (
            <div key={keys} className="flex items-center justify-between gap-3">
              <dt className="text-shell-500 dark:text-shell-400">{description}</dt>
              <dd className="shrink-0 rounded border border-shell-300 bg-shell-100 px-1.5 py-0.5 font-mono text-[10px] text-shell-600 dark:border-shell-600 dark:bg-shell-800 dark:text-shell-300">
                {keys}
              </dd>
            </div>
          ))}
        </dl>
      </SettingsGroup>
    </div>
  );
}
