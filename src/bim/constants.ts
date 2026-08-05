/**
 * Assets that must be served from our own origin rather than a CDN.
 * `vite.config.ts` copies them into `<outDir>/thatopen` at build time.
 */
const base = import.meta.env.BASE_URL;

/** Version-matched fragments worker (see `vite.config.ts`). */
export const FRAGMENTS_WORKER_URL = `${base}thatopen/worker.mjs`;

/** Directory containing `web-ifc.wasm` / `web-ifc-mt.wasm`. */
export const WEB_IFC_WASM_PATH = `${base}thatopen/`;

/** Name of the Highlighter style used for click selection. */
export const SELECT_STYLE = "select";

/**
 * Names the `Classifier` stores its groups under. They are passed explicitly
 * rather than relying on the component's defaults, so reading the results back
 * cannot drift from writing them.
 */
export const CLASSIFICATIONS = {
  categories: "Categories",
  storeys: "Storeys",
} as const;

/** File extensions the viewer knows how to open. */
export const SUPPORTED_EXTENSIONS = [".ifc", ".frag"] as const;

/** Colors shared by the 3D overlays and the UI that controls them. */
export const HIGHLIGHT_COLORS = {
  select: "#38bdf8",
} as const;

export const CAMERA_ORIENTATIONS = [
  "front",
  "back",
  "left",
  "right",
  "top",
  "bottom",
] as const;

export type CameraOrientation = (typeof CAMERA_ORIENTATIONS)[number];
