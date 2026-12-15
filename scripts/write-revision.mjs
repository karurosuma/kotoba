import { execSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

function revision() {
  try {
    const sha = execSync("git rev-parse --short=7 HEAD", {
      cwd: root,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
    if (/^[0-9a-f]{7,40}$/.test(sha)) return sha;
  } catch {
    /* not a checkout */
  }
  return "";
}

const id = revision();
if (!id) {
  console.error("write-revision: left the existing id in place");
} else {
  const file = join(root, "src/lib/revision.ts");
  writeFileSync(file, `export const revision = ${JSON.stringify(id)};\n`);
  console.log(`write-revision: ${id}`);
}
