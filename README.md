# Kotoba

Japanese study for N5: words, grammar, sentence building, and short tests. Scores stay in the browser. On the Progress page, save a progress file and load it again on this device or another one.

## GitHub Pages

The live site is:

**https://karurosuma.github.io/kotoba/**

This repository is already set to deploy from **main**, folder **/** (root). The files GitHub serves are `index.html`, `404.html`, `assets/`, and `favicon.svg` at the root. `404.html` is a copy of the app so a direct link such as `/kotoba/words` still opens.

## Update a course with a CMS export

Edit in the studio, then press **匯出課程**. The download is `course.json`.

Each file in `contents/` is one course. The file name is the course id (`contents/jlpt-n5-1.json` is the course `jlpt-n5-1`). Add another file to add another course. Push `main`:

```bash
git clone https://github.com/karurosuma/kotoba.git
cd kotoba
cp ~/Downloads/course.json contents/n4.json
git add contents/n4.json
git commit -m "Add the N4 course"
git push origin main
```

A push of any `contents/*.json` file starts the **Publish course** action. It rebuilds the site from every file in that folder. Do not build locally for a content change. The live site updates after the action finishes, usually a few minutes.

Put a title in the file if you do not want the raw id on screen:

```json
{ "id": "n4", "title": { "ja": "N4", "zh": "N4" } }
```

`id` is optional. Letters, numbers, and hyphens only, and it must be unique. The rest of the file stays the Kotoba export (`app` is `kotoba-cms`). An invalid file fails the action and leaves the current site up.

In the repository, open **Settings → Actions → General → Workflow permissions** and choose **Read and write permissions**, so the action can commit the rebuilt site. `main` must allow that push.

The TypeScript under `src/lib/content/` is only the fallback when `contents/` has no JSON files.


