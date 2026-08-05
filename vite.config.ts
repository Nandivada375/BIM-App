import { fileURLToPath, URL } from "node:url";
import { createRequire } from "node:module";
import { join } from "node:path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { viteStaticCopy } from "vite-plugin-static-copy";

const require = createRequire(import.meta.url);

/**
 * Absolute path to a file inside an installed package. Resolving through the
 * package entry point rather than hard-coding `node_modules/…` keeps the copy
 * targets correct under hoisted, nested and workspace layouts alike.
 */
function packageFile(name: string, subpath: string) {
  const entry = require.resolve(name).replaceAll("\\", "/");
  const marker = `/node_modules/${name}/`;
  const index = entry.lastIndexOf(marker);
  if (index === -1) throw new Error(`Could not locate the "${name}" package.`);
  return join(entry.slice(0, index + marker.length), subpath).replaceAll(
    "\\",
    "/",
  );
}

/**
 * The fragments worker and the web-ifc WASM binaries are served from our own
 * origin instead of a CDN. Keeping them local means the app works offline,
 * behind a corporate proxy and with a strict CSP, and it guarantees that the
 * worker version always matches the installed `@thatopen/fragments` version.
 */
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    viteStaticCopy({
      // `stripBase` flattens the copy: without it the plugin mirrors the whole
      // `node_modules/...` path under `dest`.
      targets: [
        {
          src: packageFile("@thatopen/fragments", "dist/Worker/worker.mjs"),
          dest: "thatopen",
          rename: { stripBase: true },
        },
        {
          src: packageFile("web-ifc", "web-ifc.wasm"),
          dest: "thatopen",
          rename: { stripBase: true },
        },
        {
          src: packageFile("web-ifc", "web-ifc-mt.wasm"),
          dest: "thatopen",
          rename: { stripBase: true },
        },
      ],
    }),
  ],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
      // three's TTFLoader — reached through the engine's font manager — imports
      // opentype.js straight from a CDN. That URL is a *static* import in the
      // bundle, so if the network blocks it the whole engine chunk fails to
      // evaluate. Point it at the local copy instead.
      "https://cdn.jsdelivr.net/npm/opentype.js@1.3.4/+esm":
        "opentype.js/dist/opentype.module.js",
    },
  },
  optimizeDeps: {
    // web-ifc ships a hand-rolled ESM/WASM bundle that the dep optimizer
    // rewrites incorrectly; excluding it keeps `locateFile` pointing at our
    // copied WASM instead of a pre-bundled chunk.
    exclude: ["web-ifc"],
  },
  worker: {
    format: "es",
  },
  build: {
    target: "es2022",
    sourcemap: true,
    chunkSizeWarningLimit: 2000,
    rollupOptions: {
      output: {
        // The engine and three.js change far less often than app code; giving
        // them their own chunks keeps them cached across deploys.
        manualChunks(id: string) {
          if (id.includes("node_modules/@thatopen/")) return "thatopen";
          if (id.includes("node_modules/three/")) return "three";
          if (id.includes("node_modules/web-ifc/")) return "web-ifc";
          return undefined;
        },
      },
    },
  },
  server: {
    port: 5173,
    host: true,
  },
});
