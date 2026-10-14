import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./src/test/setup.ts"],
    pool: "forks",
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
      "@sandeshaya/config": path.resolve(__dirname, "../../packages/config/src"),
      "@sandeshaya/db": path.resolve(__dirname, "../../packages/db/src"),
      "@sandeshaya/media": path.resolve(__dirname, "../../packages/media/src"),
    },
  },
});
