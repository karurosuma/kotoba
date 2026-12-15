# Kotoba

Offline-first Japanese study. The pages are Japanese and Traditional Chinese. Words, grammar, particles, reading, and short tests stay in this browser, with the score and the review queue. On the Progress page, save a progress file and load it again on this device or another one. Each course keeps its own progress.

The short id under the wordmark is the commit `npm run build:pages` was made from.

## GitHub Pages

The live site is:

**https://karurosuma.github.io/kotoba/**

The site is served from **main**, folder **/** (root), at `/kotoba/`. GitHub Pages serves `index.html`, `404.html`, `assets/`, `sw.js`, `version.json`, `favicon.svg`, and `og.jpg`. `404.html` is a copy of the app, so a direct link such as `/kotoba/words` still opens.

Lessons:

- Basics: kana, word order, greetings, dates, counters, colors, directions, weather, prefectures, holidays
- Words, grammar, particles, and reading
- Assignments and a timed exam
- A studio for a course that lives only in this browser

`contents/` holds the published courses: JLPT N5 through N1, and みんなの日本語 lesson groups. One JSON file is one course. The file name is the course id unless the file sets `id`.

On a first online visit the app saves those courses on the device. The gear next to the theme control can check for a newer build. After that save, lessons still open offline.

## Update a course with a CMS export

Edit in the studio, then press **匯出課程**. The download is `<id>.json`.

Add or replace a file in `contents/` and push `main`:

```bash
git clone https://github.com/karurosuma/kotoba.git
cd kotoba
cp ~/Downloads/course.json contents/n4.json
git add contents/n4.json
git commit -m "Add the N4 course"
git push origin main
```

A push of any `contents/*.json` file starts the **Publish course** action. It checks the JSON, runs `npm run build:pages`, and commits the rebuilt site. Do not build locally for a content change. The live site updates after the action finishes, usually a few minutes. An invalid file fails the action and leaves the current site up.

Put a title in the file if you do not want the raw id on screen:

```json
{ "id": "n4", "title": { "ja": "N4", "zh": "N4" } }
```

`id` is optional. Lowercase letters, numbers, and hyphens only, unique, at most 40 characters. The rest of the file stays the Kotoba export (`app` is `kotoba-cms`, `version` is `1`). A course may hold 400 words, 80 grammar points, 40 particles, 20 articles, 80 sentences, and 40 assessments. The file must be under 2 MB.

In the repository, open **Settings → Actions → General → Workflow permissions** and choose **Read and write permissions**, so the action can commit the rebuilt site. `main` must allow that push.

The TypeScript under `src/lib/content/` is only the fallback when `contents/` has no JSON files.

A change to the app, not to a course file, is not published by that action. Run `npm run build:pages`, commit the rebuilt root and `docs/`, and push `main`. Do not leave old hashed files in `assets/` or `docs/assets/`.

## Build locally

Node.js 22.

```bash
git clone https://github.com/karurosuma/kotoba.git
cd kotoba
npm ci
npm run build:pages
```

`npm run build:pages` writes the site to `docs/` and copies the same files to the repository root.

The development server is separate. It uses base `/`, not `/kotoba/`:

```bash
npm run dev
```

Open http://127.0.0.1:8080/ .

To open the Pages build, serve this repository under `/kotoba/`:

```bash
mkdir -p /tmp/kotoba-site
ln -sfn "$PWD" /tmp/kotoba-site/kotoba
python3 -m http.server 4173 --directory /tmp/kotoba-site
```

Open http://127.0.0.1:4173/kotoba/ . That server does not send the app shell for a direct path such as `/kotoba/words`. The container image below does.

## Container image

From the repository root:

```bash
docker build -t kotoba .
docker run --rm -p 8080:80 kotoba
```

Open http://127.0.0.1:8080/kotoba/ .

The image runs `npm run build:pages` with Node.js 22, then nginx serves `docs/` at `/kotoba/`. A path with no file returns the app shell.
