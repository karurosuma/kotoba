# Kotoba

Japanese study for N5: words, grammar, sentence building, and short tests. Scores stay in the browser. On the Progress page, save a progress file and load it again on this device or another one.

## GitHub Pages

The live site is:

**https://karurosuma.github.io/kotoba/**

This repository is already set to deploy from **main**, folder **/** (root). The files GitHub serves are `index.html`, `404.html`, `assets/`, and `favicon.svg` at the root. `404.html` is a copy of the app so a direct link such as `/kotoba/words` still opens.

## Update the course with a CMS export

Edit in the studio, then press **匯出課程**. The download is `course.json`.

Commit that file as `content/course.json` and push `main`:

```bash
git clone https://github.com/karurosuma/kotoba.git
cd kotoba
# replace this file with the studio export
cp ~/Downloads/course.json content/course.json
git add content/course.json
git commit -m "Update the course"
git push origin main
```

That push starts the **Publish course** action. The action checks the JSON, rebuilds the site, and commits the Pages files. Do not build locally for a content change. The live site updates after the action finishes, usually a few minutes.

The export must be the Kotoba file (`app` is `kotoba-cms`). An invalid file fails the action and leaves the current site up.

In the repository, open **Settings → Actions → General → Workflow permissions** and choose **Read and write permissions**, so the action can commit the rebuilt site. `main` must allow that push.

The TypeScript under `src/lib/content/` is only the fallback when `content/course.json` is absent. Once the JSON is in the repo, the site uses the JSON.

