import { mkdirSync, writeFileSync } from "node:fs";
import { createServer } from "vite";

const server = await createServer({
  configFile: "vite.pages.config.ts",
  server: { middlewareMode: true },
  appType: "custom",
});

const mod = await server.ssrLoadModule("/src/cms/model.ts");
const file = {
  app: "kotoba-cms",
  version: 1,
  exportedAt: new Date().toISOString(),
  course: mod.seedFromModules(),
};
const parsed = mod.courseFileSchema.safeParse(file);
if (!parsed.success) {
  console.error(parsed.error.issues.slice(0, 8));
  await server.close();
  process.exit(1);
}
mkdirSync("content", { recursive: true });
writeFileSync("content/course.json", `${JSON.stringify(file, null, 2)}\n`);
console.log(
  `wrote content/course.json (${file.course.words.length} words, ${file.course.articles.length} articles)`,
);
await server.close();
