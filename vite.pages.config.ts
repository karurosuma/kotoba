import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vite";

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
    tailwindcss(),
    tanstackStart({
      spa: { enabled: true },
    }),
    viteReact(),
  ],
});
