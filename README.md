# Kotoba

Japanese study for N5: words, grammar, sentence building, and short tests. Scores stay in the browser. On the Progress page, save a progress file and load it again on this device or another one.

## GitHub Pages

The live site is:

**https://karurosuma.github.io/kotoba/**

This repository is already set to deploy from **main**, folder **/** (root). The files GitHub serves are `index.html`, `404.html`, `assets/`, and `favicon.svg` at the root. `404.html` is a copy of the app so a direct link such as `/kotoba/words` still opens.

`docs/` is the same static build. Rebuild it after changing the course:

```bash
npm install
npm run build:pages
```

Then copy `docs/index.html`, `docs/404.html`, `docs/assets/`, `docs/favicon.svg`, and `docs/og.jpg` onto the same paths at the repository root and push `main`.
