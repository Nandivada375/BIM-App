# Open BIM Viewer

A BIM web app built on the [ThatOpen](https://github.com/ThatOpen) engine —
`@thatopen/components`, `@thatopen/components-front` and the v3 **fragments**
streaming engine — with React 19, TypeScript and Tailwind CSS v4.

Open an IFC file in the browser and it is converted to fragments, streamed to
the GPU tile by tile, and explorable: spatial tree, property sets, category and
storey grouping, isolation, section planes and measurements.

![Open BIM Viewer](docs/screenshot-dark.png)

## What it does

| | |
|---|---|
| **Load** | Drag and drop `.ifc` (converted in a worker via web-ifc) or `.frag` (instant). Several models at once, automatically coordinated. |
| **Explore** | IFC spatial tree with search, click-to-select in the viewport, hover highlighting. |
| **Inspect** | Attributes, property sets (`Pset_*`) and quantity sets (`Qto_*`), plus the IFC GlobalId. |
| **Filter** | Groups by IFC category and by building storey; select, isolate or hide any group in one click. |
| **Section** | Double-click a surface to cut through it; drag the plane, delete it with <kbd>Delete</kbd>. |
| **Measure** | Length and area, snapped to model geometry. |
| **Navigate** | Perspective/orthographic, orbit/walk/plan modes, six axis-aligned views, zoom to selection. |
| **Export** | Save any model as `.frag` — reopening skips IFC parsing entirely. |
| **Tune** | Graphics quality, ambient occlusion, outlines, streaming freeze, light/dark theme. |

## Getting started

```bash
npm install
npm run dev          # http://localhost:5173
```

```bash
npm run build        # typecheck + production bundle in dist/
npm run preview      # serve the production build
npm run typecheck
```

Requires Node 20+ and a browser with WebGL 2 (Chrome 90+, Firefox 88+, Safari
16.4+, Edge 90+).

There is no sample model in the repo. Any IFC2X3 / IFC4 file works — the
[ThatOpen test models](https://github.com/ThatOpen/engine_components/tree/main/resources)
are a good starting point.

## How it fits together

```
src/
├─ bim/                    Engine layer — no React
│  ├─ viewer.ts            BimViewer: owns Components, the world and every tool
│  ├─ properties.ts        IFC item data → panel-ready rows and groups
│  ├─ categories.ts        IFCBUILDINGSTOREY → "Building Storey"
│  ├─ constants.ts         Worker/WASM URLs, classification names, colors
│  ├─ types.ts             UI-facing types (no engine objects leak out)
│  └─ ViewerProvider.tsx   Creates the viewer, pipes its events into the store
├─ state/                  Zustand store + theme (outside React, the 3D scene needs it)
├─ components/
│  ├─ viewport/            Canvas host, floating toolbar, view cube
│  ├─ panels/              Models, structure, groups, properties, tools, settings
│  ├─ layout/              Top bar, side panel, status bar, toasts, error boundary
│  └─ ui/                  Button, toggle, slider, icons, feedback
└─ hooks/                  Keyboard shortcuts, frame stats
```

**One rule holds the design together: React never touches the engine directly.**
`BimViewer` is a plain class. It owns the `Components` instance, the world, and
every tool, and it emits typed events (`modelsChanged`, `selectionChanged`,
`propertiesChanged`, …). `ViewerProvider` subscribes to those events and writes
them into a Zustand store; panels read the store. The render loop therefore
never enters React's reconciler, and the 3D layer can be exercised without
mounting a component.

### Notes on the engine

A few decisions that are easy to get wrong with the v3 fragments engine:

- **The worker and WASM are served from our own origin.** `FragmentsManager.getWorker()`
  fetches the worker from unpkg; instead `vite.config.ts` copies the
  version-matched `worker.mjs` and the web-ifc `.wasm` binaries into
  `dist/thatopen/`. The app works offline, behind a proxy, and under a strict CSP.
- **`fragments.list.onItemSet` fires while the worker is still streaming.** It is
  used only to attach the model to the scene and the camera; every data query
  waits for the `load()` promise instead, otherwise the worker answers
  `Model not found`.
- **Classification names are passed explicitly.** `Classifier.byCategory()` stores
  *queries*, not fixed item lists, so group sizes are read through the group's
  own `get()` rather than its static `map`.
- **three's `TTFLoader` imports opentype.js from a CDN** as a *static* import, which
  means a blocked CDN stops the whole engine chunk from evaluating. The URL is
  aliased to a local copy in `vite.config.ts`.
- **The camera drives streaming.** Every `rest`/`update` from the camera controls
  triggers `fragments.core.update(true)` so the visible tiles stay in sync.

## Keyboard

| Key | Action |
|---|---|
| <kbd>F</kbd> | Zoom to selection (or extents) |
| <kbd>I</kbd> | Isolate selection |
| <kbd>H</kbd> / <kbd>Shift</kbd>+<kbd>H</kbd> | Hide selection / show everything |
| <kbd>Ctrl</kbd>+click | Add to selection |
| <kbd>Esc</kbd> | Cancel the active tool, else clear the selection |
| <kbd>Delete</kbd> | Remove the section plane under the cursor |

## Performance

Fragments streams geometry based on the camera, so model size is mostly a
question of how much detail you ask for:

- **Graphics quality** (Settings) is the main lever — it changes tile resolution
  across every loaded model.
- **Freeze streaming** stops tile loading entirely, useful for a fixed view.
- **Export to `.frag`** once and load that afterwards; IFC parsing is by far the
  most expensive step and it only has to happen once.
- Ambient occlusion and outlines are full-screen passes; turning them off buys
  frames on integrated GPUs.

## Built with

[@thatopen/components](https://github.com/ThatOpen/engine_components) ·
[@thatopen/fragments](https://github.com/ThatOpen/engine_fragments) ·
[web-ifc](https://github.com/ThatOpen/engine_web-ifc) ·
[three.js](https://threejs.org) · [React](https://react.dev) ·
[Tailwind CSS](https://tailwindcss.com) · [Vite](https://vite.dev) ·
[Zustand](https://zustand.docs.pmnd.rs)

The previous NVIDIA Omniverse retail-planning page is kept under
[`legacy/retail-omniverse/`](legacy/retail-omniverse/).

## License

MIT
