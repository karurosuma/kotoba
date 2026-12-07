import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vite";

/**
 * Static build for GitHub Pages at https://karurosuma.github.io/japanese/
 * The preview and Vercel build keep using vite.config.ts (base "/").
 */
export default defineConfig({
  base: "/japanese/",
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
