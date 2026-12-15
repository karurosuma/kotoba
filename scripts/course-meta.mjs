/** Id and title for one contents/*.json file. The study app loads the rest on demand. */
export function courseMetaFrom(path, raw) {
  const file = String(path).split(/[/\\]/).pop() || String(path);
  const stem = file.replace(/\.json$/i, "");
  const explicit = raw && typeof raw.id === "string" ? raw.id : "";
  const id = (explicit || stem).trim().toLowerCase();
  const given = raw && raw.title && typeof raw.title === "object" ? raw.title : null;
  const title = given
    ? {
        ja: typeof given.ja === "string" ? given.ja : "",
        zh: typeof given.zh === "string" ? given.zh : "",
      }
    : { ja: id, zh: id };
  return { id, file, title };
}
