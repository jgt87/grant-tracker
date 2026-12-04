// The SharePoint build: the site's app from the same source, with three parts swapped for what a
// SharePoint HTML page allows (no calls to other sites, no downloads), into one script and one style
// that sharepoint/build.mjs puts inside a single HTML file.
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

const here = (p: string) => fileURLToPath(new URL(p, import.meta.url));

export default defineConfig({
  root: here(".."),
  base: "./",
  plugins: [react(), tailwindcss()],
  resolve: {
    // Only App.tsx imports these three; the site's own files stay as they are.
    alias: [
      { find: /^\.\.\/hooks\/usePrices$/, replacement: here("usePrices.ts") },
      { find: /^\.\/ExportButton$/, replacement: here("ExportButton.tsx") },
      { find: /^\.\/PriceSource$/, replacement: here("PriceSource.tsx") },
    ],
  },
  build: {
    outDir: here(".build"),
    emptyOutDir: true,
    cssCodeSplit: false,
    modulePreload: false,
    assetsInlineLimit: Number.MAX_SAFE_INTEGER,
    rollupOptions: {
      input: here("index.html"),
      // One script: the CSV export's lazy import would else be a second file.
      output: { codeSplitting: false },
    },
  },
});
