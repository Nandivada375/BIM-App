import { create } from "zustand";
import type {
  ClassificationGroup,
  ItemProperties,
  LoadTask,
  MeasurementTool,
  ModelIdMap,
  ModelSummary,
} from "@/bim/types";

export type PanelId =
  | "models"
  | "structure"
  | "classification"
  | "properties"
  | "tools"
  | "settings";

export interface Toast {
  id: number;
  message: string;
  tone: "error" | "info";
}

export interface ViewerSettings {
  grid: boolean;
  edges: boolean;
  postproduction: boolean;
  graphicsQuality: number;
  projection: "Perspective" | "Orthographic";
  navigation: "Orbit" | "FirstPerson" | "Plan";
  streamingFrozen: boolean;
}

interface ViewerState {
  /** True once the engine finished booting and the canvas is live. */
  ready: boolean;
  models: ModelSummary[];
  selection: ModelIdMap;
  properties: ItemProperties | null;
  classifications: ClassificationGroup[];
  planeCount: number;
  task: LoadTask | null;
  toasts: Toast[];

  activePanel: PanelId;
  leftPanelOpen: boolean;
  rightPanelOpen: boolean;

  measurementTool: MeasurementTool;
  clippingEnabled: boolean;
  settings: ViewerSettings;

  setReady: (ready: boolean) => void;
  setModels: (models: ModelSummary[]) => void;
  setSelection: (selection: ModelIdMap) => void;
  setProperties: (properties: ItemProperties | null) => void;
  setClassifications: (classifications: ClassificationGroup[]) => void;
  setPlaneCount: (count: number) => void;
  setTask: (task: LoadTask | null) => void;
  pushToast: (message: string, tone?: Toast["tone"]) => void;
  dismissToast: (id: number) => void;

  setActivePanel: (panel: PanelId) => void;
  toggleLeftPanel: () => void;
  toggleRightPanel: () => void;

  setMeasurementTool: (tool: MeasurementTool) => void;
  setClippingEnabled: (enabled: boolean) => void;
  patchSettings: (patch: Partial<ViewerSettings>) => void;
}

let toastId = 0;

export const useViewerStore = create<ViewerState>()((set) => ({
  ready: false,
  models: [],
  selection: {},
  properties: null,
  classifications: [],
  planeCount: 0,
  task: null,
  toasts: [],

  activePanel: "models",
  leftPanelOpen: true,
  rightPanelOpen: true,

  measurementTool: "none",
  clippingEnabled: false,
  settings: {
    grid: true,
    edges: false,
    postproduction: true,
    graphicsQuality: 1,
    projection: "Perspective",
    navigation: "Orbit",
    streamingFrozen: false,
  },

  setReady: (ready) => set({ ready }),
  setModels: (models) => set({ models }),
  setSelection: (selection) => set({ selection }),
  setProperties: (properties) => set({ properties }),
  setClassifications: (classifications) => set({ classifications }),
  setPlaneCount: (planeCount) => set({ planeCount }),
  setTask: (task) => set({ task }),

  pushToast: (message, tone = "error") =>
    set((state) => ({
      // Two identical errors in a row (a retry, say) should not stack up.
      toasts: state.toasts.some((toast) => toast.message === message)
        ? state.toasts
        : [...state.toasts, { id: ++toastId, message, tone }],
    })),
  dismissToast: (id) =>
    set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),

  setActivePanel: (activePanel) => set({ activePanel, leftPanelOpen: true }),
  toggleLeftPanel: () => set((state) => ({ leftPanelOpen: !state.leftPanelOpen })),
  toggleRightPanel: () =>
    set((state) => ({ rightPanelOpen: !state.rightPanelOpen })),

  setMeasurementTool: (measurementTool) => set({ measurementTool }),
  setClippingEnabled: (clippingEnabled) => set({ clippingEnabled }),
  patchSettings: (patch) =>
    set((state) => ({ settings: { ...state.settings, ...patch } })),
}));
