import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vite";
// @ts-expect-error JS plugin alongside the TS vite config
import { courseCatalogPlugin } from "./scripts/course-catalog-plugin.mjs";

/**
 * Static build for GitHub Pages at https://karurosuma.github.io/kotoba/
 * The preview and Vercel build keep using vite.config.ts (base "/").
 */
export default defineConfig({
  base: "/kotoba/",
  resolve: { tsconfigPaths: true },
  build: {
    outDir: "docs",
    emptyOutDir: true,
  },
  plugins: [
    courseCatalogPlugin(),
    tailwindcss(),
    tanstackStart({
      spa: { enabled: true },
    }),
    viteReact(),
  ],
});
