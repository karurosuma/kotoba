import { cpSync, existsSync, rmSync } from "node:fs";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const docs = join(root, "docs");

for (const name of [
  "index.html",
  "404.html",
  "favicon.svg",
  "icon-180.png",
  "icon-192.png",
  "icon-512.png",
  "manifest.json",
  "og.jpg",
  ".nojekyll",
  "sw.js",
  "version.json",
]) {
  const from = join(docs, name);
  if (!existsSync(from)) {
    console.error(`pages build did not write docs/${name}`);
    process.exit(1);
  }
  cpSync(from, join(root, name));
}

rmSync(join(root, "assets"), { recursive: true, force: true });
cpSync(join(docs, "assets"), join(root, "assets"), { recursive: true });
console.log("copied the Pages build to the repository root");
