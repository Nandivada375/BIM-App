import type * as FRAGS from "@thatopen/fragments";

/** A model as the UI knows it — deliberately free of engine objects. */
export interface ModelSummary {
  id: string;
  name: string;
  /** Bytes of the source file, for the models panel. */
  size: number;
  source: "ifc" | "frag";
  visible: boolean;
  itemCount: number;
  categoryCount: number;
  loadedAt: number;
}

/** One node of the IFC spatial structure, flattened for rendering. */
export interface TreeNode {
  /** `${modelId}:${localId}` — stable across re-renders. */
  key: string;
  modelId: string;
  localId: number | null;
  category: string;
  name: string;
  children: TreeNode[];
}

/** A single attribute row in the properties panel. */
export interface PropertyRow {
  name: string;
  value: string;
  type?: string;
}

/** A named group of property rows (an IFC property set or quantity set). */
export interface PropertyGroup {
  name: string;
  rows: PropertyRow[];
}

/** Everything the properties panel needs about the current selection. */
export interface ItemProperties {
  modelId: string;
  localId: number;
  guid: string | null;
  category: string;
  name: string;
  attributes: PropertyRow[];
  groups: PropertyGroup[];
}

/** Progress of a long-running load, surfaced in the status bar. */
export interface LoadTask {
  id: string;
  label: string;
  /** 0–1, or `null` while the step has no measurable progress. */
  progress: number | null;
}

export type ClassificationSystem = "categories" | "storeys";

export interface ClassificationGroup {
  system: ClassificationSystem;
  name: string;
  count: number;
}

export type MeasurementTool = "none" | "length" | "area";

/** Re-exported so UI code never imports the fragments package directly. */
export type ModelIdMap = Record<string, Set<number>>;
export type FragmentsModel = FRAGS.FragmentsModel;
