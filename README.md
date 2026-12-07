# Kotoba

Japanese study for N5: words, grammar, sentence building, and short tests. Scores stay in the browser. Save a progress file and load it again on this device or another one.

## GitHub Pages

The live site is the `docs/` folder:

**https://karurosuma.github.io/japanese/**

Repository settings: Pages → Deploy from a branch → `main` → `/docs`.

Rebuild after changing the course:

```bash
npm install
npm run build:pages
```

That writes a static site into `docs/` (including `404.html` so deep links keep working). Commit `docs/` and push `main`.

The app is served from `/japanese/`, which matches this repository name.
