import * as OBC from "@thatopen/components";
import * as OBCF from "@thatopen/components-front";
import type * as FRAGS from "@thatopen/fragments";
import * as THREE from "three";
import { prettifyCategory } from "./categories";
import {
  CLASSIFICATIONS,
  FRAGMENTS_WORKER_URL,
  HIGHLIGHT_COLORS,
  SELECT_STYLE,
  WEB_IFC_WASM_PATH,
  type CameraOrientation,
} from "./constants";
import type {
  ClassificationGroup,
  ItemProperties,
  MeasurementTool,
  ModelIdMap,
  ModelSummary,
  TreeNode,
} from "./types";
import { readItemProperties } from "./properties";

/** Events the viewer pushes to whoever is driving the UI. */
export interface ViewerEvents {
  modelsChanged: ModelSummary[];
  selectionChanged: ModelIdMap;
  propertiesChanged: ItemProperties | null;
  classificationsChanged: ClassificationGroup[];
  planesChanged: number;
  taskChanged: { id: string; label: string; progress: number | null } | null;
  error: string;
}

type Listener<K extends keyof ViewerEvents> = (payload: ViewerEvents[K]) => void;

type World = OBC.SimpleWorld<
  OBC.SimpleScene,
  OBC.OrthoPerspectiveCamera,
  OBCF.PostproductionRenderer
>;

const THEME = {
  dark: {
    background: new THREE.Color("#0b0f19"),
    grid: new THREE.Color("#334155"),
    ambient: new THREE.Color("#e2e8f0"),
    directional: new THREE.Color("#ffffff"),
  },
  light: {
    background: new THREE.Color("#eef1f6"),
    grid: new THREE.Color("#94a3b8"),
    ambient: new THREE.Color("#ffffff"),
    directional: new THREE.Color("#ffffff"),
  },
} as const;

/**
 * Owns every ThatOpen/three.js object in the app.
 *
 * React components never touch the engine directly: they call methods here and
 * subscribe to the events above. That keeps the render loop out of React's
 * reconciliation and makes the whole 3D layer testable on its own.
 */
export class BimViewer {
  readonly components = new OBC.Components();

  private _world: World | null = null;
  private _initPromise: Promise<void> | null = null;
  private _container: HTMLElement | null = null;
  private _disposed = false;
  private _measurementTool: MeasurementTool = "none";
  private _clippingEnabled = false;
  private _modelMeta = new Map<
    string,
    { name: string; size: number; source: "ifc" | "frag"; loadedAt: number }
  >();

  /**
   * Listener buckets keyed by event name. The public `on`/`emit` signatures
   * keep every call site type-safe; inside, the payload type varies per key, so
   * the map itself is intentionally untyped.
   */
  private readonly _listeners = new Map<
    keyof ViewerEvents,
    Set<(payload: never) => void>
  >();

  private readonly _abort = new AbortController();

  get world(): World {
    if (!this._world) throw new Error("BimViewer: not initialized yet.");
    return this._world;
  }

  /** The world's renderer, which is always set once `init` has resolved. */
  private get renderer(): OBCF.PostproductionRenderer {
    const { renderer } = this.world;
    if (!renderer) throw new Error("BimViewer: the world has no renderer.");
    return renderer;
  }

  get fragments() {
    return this.components.get(OBC.FragmentsManager);
  }

  get highlighter() {
    return this.components.get(OBCF.Highlighter);
  }

  get hider() {
    return this.components.get(OBC.Hider);
  }

  get classifier() {
    return this.components.get(OBC.Classifier);
  }

  get clipper() {
    return this.components.get(OBC.Clipper);
  }

  // ---------------------------------------------------------------- lifecycle

  /**
   * Boots the engine into `container`. Safe to call more than once — the
   * in-flight promise is reused, so React's StrictMode double-mount (and any
   * other double call) never produces two WebGL contexts for one canvas.
   */
  init(container: HTMLElement, theme: "light" | "dark") {
    this._initPromise ??= this.boot(container, theme);
    return this._initPromise;
  }

  private async boot(container: HTMLElement, theme: "light" | "dark") {
    this._container = container;

    const worlds = this.components.get(OBC.Worlds);
    const world = worlds.create<
      OBC.SimpleScene,
      OBC.OrthoPerspectiveCamera,
      OBCF.PostproductionRenderer
    >();
    world.name = "main";

    const renderer = new OBCF.PostproductionRenderer(this.components, container);
    world.scene = new OBC.SimpleScene(this.components);
    world.renderer = renderer;
    world.camera = new OBC.OrthoPerspectiveCamera(this.components);

    world.scene.setup();
    this._world = world;

    this.components.init();

    // Ambient occlusion makes an untextured BIM model read as solid geometry.
    renderer.postproduction.enabled = true;
    renderer.postproduction.style = OBCF.PostproductionAspect.COLOR_SHADOWS;

    // Switching projection swaps `camera.three` for a different object, but the
    // postproduction composer baked the old one into its passes — without this
    // the viewport keeps rendering through the perspective camera while the
    // controls drive the orthographic one, and the view appears frozen.
    world.camera.projection.onChanged.add(() => {
      renderer.postproduction.updateCamera();
    });

    this.components.get(OBC.Grids).create(world);
    this.applyTheme(theme);

    await world.camera.controls.setLookAt(24, 18, 24, 0, 0, 0);

    await this.setupFragments();
    this.setupSelection();
    this.setupClipping();

    // Fragments streams geometry based on where the camera is, so every time it
    // settles we ask the engine to refresh the visible tiles.
    world.camera.controls.addEventListener("rest", this.requestUpdate);
    world.camera.controls.addEventListener("update", this.requestUpdate);
  }

  private async setupFragments() {
    const fragments = this.fragments;
    fragments.init(FRAGMENTS_WORKER_URL);

    // Only wiring here: at this point the worker is still streaming the model,
    // so any data query would race it. The panels are refreshed once the
    // `load` call below resolves.
    fragments.list.onItemSet.add(({ value: model }) => {
      model.useCamera(this.world.camera.three);
      this.world.scene.three.add(model.object);
      this.requestUpdate();
    });

    fragments.list.onItemDeleted.add(() => {
      void this.refreshAfterModelChange();
    });

    const ifcLoader = this.components.get(OBC.IfcLoader);
    await ifcLoader.setup({
      autoSetWasm: false,
      wasm: { path: WEB_IFC_WASM_PATH, absolute: true },
    });
  }

  private setupSelection() {
    const highlighter = this.highlighter;
    highlighter.setup({
      world: this.world,
      selectMaterialDefinition: {
        color: new THREE.Color(HIGHLIGHT_COLORS.select),
        opacity: 1,
        transparent: false,
        renderedFaces: 0,
      },
    });
    highlighter.multiple = "ctrlKey";
    highlighter.zoomToSelection = false;

    const events = highlighter.events[SELECT_STYLE];
    events.onHighlight.add((modelIdMap) => {
      this.emit("selectionChanged", modelIdMap);
      void this.emitProperties(modelIdMap);
    });
    events.onClear.add(() => {
      this.emit("selectionChanged", {});
      this.emit("propertiesChanged", null);
    });

    const hoverer = this.components.get(OBCF.Hoverer);
    hoverer.world = this.world;
    hoverer.enabled = true;
  }

  private setupClipping() {
    const clipper = this.clipper;
    clipper.setup({
      color: new THREE.Color(HIGHLIGHT_COLORS.select),
      opacity: 0.12,
      size: 6,
    });
    clipper.enabled = false;
    clipper.visible = false;
    // Per-material planes let the section fill sit exactly on the cut instead
    // of being clipped away by the very plane that produced it.
    clipper.localClippingPlanes = true;

    const container = this._container;
    if (!container) return;
    const { signal } = this._abort;

    container.addEventListener(
      "dblclick",
      () => {
        if (!this._clippingEnabled) return;
        void clipper.create(this.world).then(() => {
          this.emit("planesChanged", clipper.list.size);
        });
      },
      { signal },
    );

    window.addEventListener(
      "keydown",
      (event) => {
        if (event.key !== "Delete" && event.key !== "Backspace") return;
        if (!this._clippingEnabled) return;
        if (isTypingTarget(event.target)) return;
        void clipper.delete(this.world).then(() => {
          this.emit("planesChanged", clipper.list.size);
        });
      },
      { signal },
    );
  }

  dispose() {
    if (this._disposed) return;
    this._disposed = true;
    this._abort.abort();
    const world = this._world;
    if (world) {
      world.camera.controls.removeEventListener("rest", this.requestUpdate);
      world.camera.controls.removeEventListener("update", this.requestUpdate);
    }
    this.components.dispose();
    this._world = null;
    this._listeners.clear();
  }

  // ------------------------------------------------------------------- events

  on<K extends keyof ViewerEvents>(event: K, listener: Listener<K>) {
    let set = this._listeners.get(event);
    if (!set) {
      set = new Set();
      this._listeners.set(event, set);
    }
    const bucket = set as Set<Listener<K>>;
    bucket.add(listener);
    return () => {
      bucket.delete(listener);
    };
  }

  private emit<K extends keyof ViewerEvents>(event: K, payload: ViewerEvents[K]) {
    const set = this._listeners.get(event) as Set<Listener<K>> | undefined;
    if (!set) return;
    for (const listener of set) listener(payload);
  }

  private requestUpdate = () => {
    if (this._disposed || !this.fragments.initialized) return;
    void this.fragments.core.update(true);
  };

  // ------------------------------------------------------------------ loading

  /** Converts an IFC file to fragments and adds it to the scene. */
  async loadIfc(file: File) {
    const taskId = `ifc-${file.name}-${Date.now()}`;
    this.emit("taskChanged", {
      id: taskId,
      label: `Converting ${file.name}`,
      progress: null,
    });
    try {
      const buffer = new Uint8Array(await file.arrayBuffer());
      const loader = this.components.get(OBC.IfcLoader);
      const modelId = uniqueModelId(this.fragments, stripExtension(file.name));
      this._modelMeta.set(modelId, {
        name: stripExtension(file.name),
        size: file.size,
        source: "ifc",
        loadedAt: Date.now(),
      });
      await loader.load(buffer, true, modelId);
      await this.refreshAfterModelChange();
      await this.fitToAll();
    } catch (error) {
      this.emit("error", describeError(error, `Could not read ${file.name}`));
    } finally {
      this.emit("taskChanged", null);
    }
  }

  /** Loads a pre-converted `.frag` file — no IFC parsing, so it is instant. */
  async loadFragments(file: File) {
    const taskId = `frag-${file.name}-${Date.now()}`;
    this.emit("taskChanged", {
      id: taskId,
      label: `Loading ${file.name}`,
      progress: 0,
    });
    try {
      const buffer = await file.arrayBuffer();
      const modelId = uniqueModelId(this.fragments, stripExtension(file.name));
      this._modelMeta.set(modelId, {
        name: stripExtension(file.name),
        size: file.size,
        source: "frag",
        loadedAt: Date.now(),
      });
      await this.fragments.core.load(buffer, {
        modelId,
        camera: this.world.camera.three,
        onProgress: ({ progress }) =>
          this.emit("taskChanged", {
            id: taskId,
            label: `Loading ${file.name}`,
            progress,
          }),
      });
      await this.refreshAfterModelChange();
      await this.fitToAll();
    } catch (error) {
      this.emit("error", describeError(error, `Could not read ${file.name}`));
    } finally {
      this.emit("taskChanged", null);
    }
  }

  /** Routes a dropped/picked file to the right loader by extension. */
  async loadFile(file: File) {
    const name = file.name.toLowerCase();
    if (name.endsWith(".ifc")) return this.loadIfc(file);
    if (name.endsWith(".frag")) return this.loadFragments(file);
    this.emit(
      "error",
      `${file.name} is not supported. Drop an .ifc or .frag file.`,
    );
  }

  async removeModel(modelId: string) {
    await this.highlighter.clear();
    await this.fragments.core.disposeModel(modelId);
    this._modelMeta.delete(modelId);
    // Measurements and section planes are anchored to geometry that is now
    // gone, so an empty scene should not keep showing them.
    if (this.fragments.list.size === 0) {
      this.clearMeasurements();
      this.deleteAllPlanes();
    }
  }

  /**
   * Exports the model as a `.frag` file. Re-opening that file skips IFC
   * parsing entirely, which is the main reason to keep fragments around.
   */
  async exportFragments(modelId: string) {
    const model = this.fragments.list.get(modelId);
    if (!model) return;
    const buffer = await model.getBuffer(false);
    const meta = this._modelMeta.get(modelId);
    downloadBlob(
      new Blob([buffer as ArrayBuffer]),
      `${meta?.name ?? modelId}.frag`,
    );
  }

  // ------------------------------------------------------------------- models

  /** Recomputes every model-derived panel. Never rejects: it is also called
   * from engine events, where a rejection would surface as an unhandled one. */
  private async refreshAfterModelChange() {
    if (this._disposed) return;
    try {
      await this.emitModels();
      await this.buildClassifications();
    } catch (error) {
      this.emit("error", describeError(error, "Could not read the model"));
    }
    this.requestUpdate();
  }

  private async emitModels() {
    const summaries: ModelSummary[] = [];
    for (const [id, model] of this.fragments.list) {
      const meta = this._modelMeta.get(id);
      const [items, categories] = await Promise.all([
        model.getItemsIdsWithGeometry(),
        model.getCategories(),
      ]);
      const visibleItems = await model.getItemsByVisibility(true);
      summaries.push({
        id,
        name: meta?.name ?? id,
        size: meta?.size ?? 0,
        source: meta?.source ?? "frag",
        visible: visibleItems.length > 0,
        itemCount: items.length,
        categoryCount: categories.length,
        loadedAt: meta?.loadedAt ?? Date.now(),
      });
    }
    summaries.sort((a, b) => a.loadedAt - b.loadedAt);
    this.emit("modelsChanged", summaries);
  }

  async setModelVisible(modelId: string, visible: boolean) {
    const model = this.fragments.list.get(modelId);
    if (!model) return;
    await model.setVisible(undefined, visible);
    await this.fragments.core.update(true);
    await this.emitModels();
  }

  // ---------------------------------------------------------------- structure

  /** Reads the IFC spatial hierarchy of a model, ready for the tree panel. */
  async getSpatialTree(modelId: string): Promise<TreeNode[]> {
    const model = this.fragments.list.get(modelId);
    if (!model) return [];
    const root = await model.getSpatialStructure();

    // One round-trip for every name in the tree instead of one per node.
    const localIds: number[] = [];
    collectLocalIds(root, localIds);
    const names = new Map<number, string>();
    if (localIds.length) {
      const data = await model.getItemsData(localIds, {
        attributesDefault: false,
        attributes: ["Name"],
        relationsDefault: { attributes: false, relations: false },
      });
      data.forEach((item, index) => {
        const attribute = item.Name;
        const value =
          attribute && !Array.isArray(attribute)
            ? String(attribute.value ?? "")
            : "";
        const id = localIds[index];
        if (id !== undefined && value) names.set(id, value);
      });
    }

    return buildTreeNodes(root, { modelId, names, category: "", nextKey: { value: 0 } });
  }

  // --------------------------------------------------------------- selection

  async select(modelIdMap: ModelIdMap, zoom = false) {
    await this.highlighter.highlightByID(SELECT_STYLE, modelIdMap, true, zoom);
  }

  async clearSelection() {
    await this.highlighter.clear(SELECT_STYLE);
  }

  get selection(): ModelIdMap {
    return this.highlighter.selection[SELECT_STYLE] ?? {};
  }

  private async emitProperties(modelIdMap: ModelIdMap) {
    const entry = Object.entries(modelIdMap).find(([, ids]) => ids.size > 0);
    if (!entry) {
      this.emit("propertiesChanged", null);
      return;
    }
    const [modelId, localIds] = entry;
    const model = this.fragments.list.get(modelId);
    const localId = [...localIds][0];
    if (!model || localId === undefined) {
      this.emit("propertiesChanged", null);
      return;
    }
    try {
      this.emit(
        "propertiesChanged",
        await readItemProperties(model, modelId, localId),
      );
    } catch (error) {
      this.emit("error", describeError(error, "Could not read properties"));
    }
  }

  // -------------------------------------------------------------- visibility

  async isolateSelection() {
    const selection = this.selection;
    if (!hasItems(selection)) return;
    await this.hider.isolate(selection);
    await this.fragments.core.update(true);
    await this.emitModels();
  }

  async hideSelection() {
    const selection = this.selection;
    if (!hasItems(selection)) return;
    await this.hider.set(false, selection);
    await this.clearSelection();
    await this.fragments.core.update(true);
    await this.emitModels();
  }

  async showAll() {
    await this.hider.set(true);
    await this.fragments.core.update(true);
    await this.emitModels();
  }

  // ---------------------------------------------------------- classifications

  /** Groups every loaded item by IFC category and by building storey. */
  private async buildClassifications() {
    if (this.fragments.list.size === 0) {
      this.emit("classificationsChanged", []);
      return;
    }
    const classifier = this.classifier;
    await classifier.byCategory({
      classificationName: CLASSIFICATIONS.categories,
    });
    await classifier.byIfcBuildingStorey({
      classificationName: CLASSIFICATIONS.storeys,
    });

    const groups: ClassificationGroup[] = [];
    for (const system of ["categories", "storeys"] as const) {
      const entries = classifier.list.get(CLASSIFICATIONS[system]);
      if (!entries) continue;
      for (const [name, data] of entries) {
        // `byCategory` stores queries rather than fixed item lists, so the
        // group's own `get()` is the only way to count both kinds.
        const count = countModelIdMap(await data.get());
        if (count > 0) groups.push({ system, name, count });
      }
    }

    groups.sort(
      (a, b) => a.system.localeCompare(b.system) || a.name.localeCompare(b.name),
    );
    this.emit("classificationsChanged", groups);
  }

  /** Resolves a classification group back to the items it contains. */
  async findClassification(
    system: ClassificationGroup["system"],
    name: string,
  ): Promise<ModelIdMap> {
    return this.classifier.find({ [CLASSIFICATIONS[system]]: [name] });
  }

  // ------------------------------------------------------------------- camera

  async fitToAll() {
    if (this.fragments.list.size === 0) return;
    await this.world.camera.fitToItems();
  }

  async fitToModel(modelId: string) {
    const model = this.fragments.list.get(modelId);
    if (!model) return;
    const ids = await model.getItemsIdsWithGeometry();
    await this.world.camera.fitToItems({ [modelId]: new Set(ids) });
  }

  async fitToSelection() {
    const selection = this.selection;
    if (!hasItems(selection)) return this.fitToAll();
    await this.world.camera.fitToItems(selection);
  }

  async setProjection(projection: OBC.CameraProjection) {
    await this.world.camera.projection.set(projection);
    // An infinite grid that fades with distance looks wrong under an
    // orthographic camera, where "distance" no longer shrinks anything.
    const grid = this.components.get(OBC.Grids).list.get(this.world.uuid);
    if (grid) grid.fade = projection === "Perspective";
  }

  setNavigationMode(mode: "Orbit" | "FirstPerson" | "Plan") {
    this.world.camera.set(mode);
  }

  async orient(orientation: CameraOrientation) {
    if (this.fragments.list.size === 0) return;
    const boxer = this.components.get(OBC.BoundingBoxer);
    const { position, target } = await boxer.getCameraOrientation(orientation);

    // Point the camera down the requested axis, then let the fit decide how far
    // back to sit. `getCameraOrientation` offsets by a single bounding-box
    // side, which on anything wider than it is tall drops the camera inside the
    // geometry.
    await this.world.camera.controls.setLookAt(
      position.x,
      position.y,
      position.z,
      target.x,
      target.y,
      target.z,
      false,
    );
    await this.world.camera.fitToItems();
  }

  // ------------------------------------------------------------------ tooling

  setClippingEnabled(enabled: boolean) {
    this._clippingEnabled = enabled;
    this.clipper.enabled = enabled;
    this.clipper.visible = enabled;
  }

  deleteAllPlanes() {
    this.clipper.deleteAll();
    this.emit("planesChanged", 0);
  }

  setMeasurementTool(tool: MeasurementTool) {
    const length = this.components.get(OBCF.LengthMeasurement);
    const area = this.components.get(OBCF.AreaMeasurement);
    length.world = this.world;
    area.world = this.world;

    length.enabled = tool === "length";
    area.enabled = tool === "area";
    this._measurementTool = tool;

    // Selection and measuring both consume clicks; only one may be live.
    this.highlighter.enabled = tool === "none";
    this.components.get(OBCF.Hoverer).enabled = tool === "none";
  }

  /** Called by the viewport on click while a measurement tool is active. */
  measurementClick() {
    if (this._measurementTool === "length") {
      void this.components.get(OBCF.LengthMeasurement).create();
    } else if (this._measurementTool === "area") {
      void this.components.get(OBCF.AreaMeasurement).create();
    }
  }

  /** Closes an area in progress (bound to double-click). */
  measurementEnd() {
    if (this._measurementTool === "area") {
      this.components.get(OBCF.AreaMeasurement).endCreation();
    }
  }

  clearMeasurements() {
    clearMeasurement(this.components.get(OBCF.LengthMeasurement));
    clearMeasurement(this.components.get(OBCF.AreaMeasurement));
    this.world.renderer?.update();
  }

  // ----------------------------------------------------------------- settings

  setGridVisible(visible: boolean) {
    const grid = this.components.get(OBC.Grids).list.get(this.world.uuid);
    if (grid) grid.config.visible = visible;
  }

  setPostproductionEnabled(enabled: boolean) {
    this.renderer.postproduction.enabled = enabled;
  }

  setEdgesEnabled(enabled: boolean) {
    const { postproduction } = this.renderer;
    postproduction.style = enabled
      ? OBCF.PostproductionAspect.COLOR_PEN_SHADOWS
      : OBCF.PostproductionAspect.COLOR_SHADOWS;
  }

  /**
   * Graphics quality trades tile resolution for frame rate. It is the single
   * most effective knob on large models.
   */
  setGraphicsQuality(quality: number) {
    const clamped = Math.min(1, Math.max(0, quality));
    this.fragments.core.settings.graphicsQuality = clamped;
    for (const [, model] of this.fragments.list) {
      model.graphicsQuality = clamped;
    }
    this.requestUpdate();
  }

  /** Freezing stops tile streaming — useful while presenting a fixed view. */
  setStreamingFrozen(frozen: boolean) {
    for (const [, model] of this.fragments.list) {
      model.frozen = frozen;
    }
    if (!frozen) this.requestUpdate();
  }

  applyTheme(theme: "light" | "dark") {
    if (!this._world) return;
    const palette = THEME[theme];
    const { scene } = this.world;
    scene.config.backgroundColor = palette.background;
    scene.config.ambientLight.color = palette.ambient;
    scene.config.ambientLight.intensity = theme === "dark" ? 2.2 : 3.2;
    scene.config.directionalLight.color = palette.directional;
    scene.config.directionalLight.intensity = theme === "dark" ? 1.2 : 1.6;

    const grid = this.components.get(OBC.Grids).list.get(this.world.uuid);
    if (grid) grid.config.color = palette.grid;

    this.world.renderer?.update();
  }
}

// -------------------------------------------------------------------- helpers

/**
 * Length and area measurements share the `Measurement` base class but not its
 * generic parameters, so they cannot be iterated as one union.
 */
function clearMeasurement<T extends Record<string, any>>(
  measurement: Pick<OBCF.Measurement<T>, "cancelCreation" | "list">,
) {
  measurement.cancelCreation();
  for (const item of [...measurement.list]) measurement.list.delete(item);
}

function collectLocalIds(node: FRAGS.SpatialTreeItem, out: number[]) {
  if (node.localId !== null && node.localId !== undefined) out.push(node.localId);
  for (const child of node.children ?? []) collectLocalIds(child, out);
}

interface TreeContext {
  modelId: string;
  names: Map<number, string>;
  /** Category inherited from the enclosing group node. */
  category: string;
  nextKey: { value: number };
}

/**
 * The engine returns the spatial structure as alternating layers: a node that
 * only names a category (no `localId`), then the items of that category, then
 * their category nodes again, and so on.
 *
 * Rendered literally that doubles the depth of the tree and puts a "PROJECT"
 * wrapper around the single project, a "SITE" wrapper around the single site…
 * So category nodes push their category down onto the items below and survive
 * only when they actually group more than one thing — which is exactly where
 * they earn their keep, e.g. the 200 walls of a storey.
 */
function buildTreeNodes(
  node: FRAGS.SpatialTreeItem,
  context: TreeContext,
): TreeNode[] {
  const category = node.category ?? context.category;
  const children = (node.children ?? []).flatMap((child) =>
    buildTreeNodes(child, { ...context, category }),
  );

  const localId = node.localId ?? null;
  if (localId !== null) {
    return [
      {
        key: `${context.modelId}:${localId}`,
        modelId: context.modelId,
        localId,
        category,
        name: context.names.get(localId) ?? prettifyCategory(category),
        children,
      },
    ];
  }

  if (children.length <= 1) return children;
  return [
    {
      key: `${context.modelId}:group:${context.nextKey.value++}`,
      modelId: context.modelId,
      localId: null,
      category,
      name: `${prettifyCategory(category)} (${children.length})`,
      children,
    },
  ];
}

/** Every item id at or below a node — used to select a whole branch. */
export function collectBranchIds(node: TreeNode, out = new Set<number>()) {
  if (node.localId !== null) out.add(node.localId);
  for (const child of node.children) collectBranchIds(child, out);
  return out;
}

function hasItems(map: ModelIdMap) {
  return Object.values(map).some((ids) => ids.size > 0);
}

function countModelIdMap(map: ModelIdMap) {
  let total = 0;
  for (const ids of Object.values(map)) total += ids.size;
  return total;
}

function stripExtension(name: string) {
  return name.replace(/\.[^.]+$/, "");
}

/** Model ids are the keys of the fragments map, so they have to be unique. */
function uniqueModelId(fragments: OBC.FragmentsManager, base: string) {
  if (!fragments.list.has(base)) return base;
  let index = 2;
  while (fragments.list.has(`${base} (${index})`)) index++;
  return `${base} (${index})`;
}

function isTypingTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false;
  return (
    target.isContentEditable ||
    ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)
  );
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

function describeError(error: unknown, fallback: string) {
  const detail = error instanceof Error ? error.message : String(error);
  return detail ? `${fallback}: ${detail}` : fallback;
}
