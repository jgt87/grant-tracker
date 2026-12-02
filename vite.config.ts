import { defineConfig, type ProxyOptions } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// The browser cannot read the price source directly (no CORS headers), so the dev and
// preview servers forward /yahoo/* to it. Only GET requests for chart data pass.
const priceProxy: Record<string, ProxyOptions> = {
  "/yahoo/v8/finance/chart/": {
    target: "https://query1.finance.yahoo.com",
    changeOrigin: true,
    rewrite: (path) => path.replace(/^\/yahoo/, ""),
    headers: { "User-Agent": "Mozilla/5.0" },
  },
};

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { host: "127.0.0.1", port: 5190, strictPort: true, proxy: priceProxy },
  preview: { host: "127.0.0.1", port: 5191, strictPort: true, proxy: priceProxy },
});
