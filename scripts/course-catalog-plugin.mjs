import { readdirSync, readFileSync } from "node:fs";
import { join, sep } from "node:path";
import { courseMetaFrom } from "./course-meta.mjs";

const virtual = "virtual:kotoba-catalog";
const resolved = `\0${virtual}`;

/** Inlines id and title only. Course bodies stay in lazy chunks. */
export function courseCatalogPlugin() {
  let root = process.cwd();
  return {
    name: "kotoba:course-catalog",
    configResolved(config) {
      root = config.root;
    },
    resolveId(id) {
      if (id === virtual) return resolved;
    },
    load(id) {
      if (id !== resolved) return null;
      const dir = join(root, "contents");
      let names = [];
      try {
        names = readdirSync(dir).filter((name) => name.endsWith(".json"));
      } catch {
        names = [];
      }
      const index = names.map((name) => {
        const raw = JSON.parse(readFileSync(join(dir, name), "utf8"));
        return courseMetaFrom(name, raw);
      });
      return `export const courseIndex = ${JSON.stringify(index)};`;
    },
    configureServer(server) {
      const contents = `${sep}contents${sep}`;
      const refresh = (file) => {
        if (!file || !file.includes(contents) || !file.endsWith(".json")) return;
        const mod = server.moduleGraph.getModuleById(resolved);
        if (mod) server.moduleGraph.invalidateModule(mod);
        server.ws.send({ type: "full-reload" });
      };
      server.watcher.on("add", refresh);
      server.watcher.on("change", refresh);
      server.watcher.on("unlink", refresh);
    },
  };
}
