import { createHash } from "node:crypto";
import { cpSync, copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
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
const swFrom = join(root, "public", "sw.js");
const swTo = join(docs, "sw.js");
if (existsSync(swFrom)) copyFileSync(swFrom, swTo);

function listAssets(dir, prefix) {
  const out = [];
  for (const name of readdirSync(dir)) {
    if (name.endsWith(".map")) continue;
    const full = join(dir, name);
    const rel = `${prefix}${name}`;
    if (statSync(full).isDirectory()) out.push(...listAssets(full, `${rel}/`));
    else out.push(rel);
  }
  return out;
}

const assetDir = join(docs, "assets");
const files = existsSync(assetDir) ? listAssets(assetDir, "assets/").sort() : [];
const swBytes = existsSync(swTo) ? readFileSync(swTo) : Buffer.alloc(0);
const id = createHash("sha256").update(files.join("\n")).update(swBytes).digest("hex").slice(0, 20);
writeFileSync(join(docs, "version.json"), `${JSON.stringify({ id, files })}\n`);
const buildMeta = `<meta name="kotoba-build" content="${id}"/>`;
for (const name of ["index.html", "404.html"]) {
  const file = join(docs, name);
  const html = readFileSync(file, "utf8");
  const next = html.includes('name="kotoba-build"')
    ? html.replace(/<meta name="kotoba-build" content="[^"]*"\/>/, buildMeta)
    : html.replace("</head>", `${buildMeta}</head>`);
  writeFileSync(file, next);
}
console.log(`wrote docs/version.json ${id} (${files.length} files)`);
console.log("wrote docs/index.html for GitHub Pages");
