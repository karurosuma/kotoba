import { cpSync, copyFileSync, existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const docs = join(root, "docs");
const client = join(docs, "client");
const shell = join(client, "_shell.html");

if (!existsSync(shell)) {
  console.error("pages build did not write docs/client/_shell.html");
  process.exit(1);
}

const stage = join(root, ".pages-stage");
rmSync(stage, { recursive: true, force: true });
mkdirSync(stage);
cpSync(client, stage, { recursive: true });
rmSync(join(stage, "_shell.html"), { force: true });
copyFileSync(shell, join(stage, "index.html"));
copyFileSync(shell, join(stage, "404.html"));
writeFileSync(join(stage, ".nojekyll"), "");
rmSync(docs, { recursive: true, force: true });
cpSync(stage, docs, { recursive: true });
rmSync(stage, { recursive: true, force: true });
rmSync(join(docs, "__grok"), { recursive: true, force: true });
rmSync(join(docs, "sw.js"), { force: true });
console.log("wrote docs/index.html for GitHub Pages");
