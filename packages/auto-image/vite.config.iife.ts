import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

export default defineConfig({
  build: {
    target: "es2020",
    emptyOutDir: false,
    sourcemap: false,
    lib: {
      entry: fileURLToPath(new URL("./src/iife.ts", import.meta.url)),
      name: "EWAutoImage",
      formats: ["iife"],
      fileName: () => "index.iife.js",
    },
    rollupOptions: {
      output: { exports: "default" },
    },
  },
});
