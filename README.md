# UniScope

UniScope is a static admissions guide for Sri Lankan A/L Technology students. It compares the same ET or BST profile against two historical intakes, using each release’s own entry rules. No student information is sent to a server. A bookmark contains only a four-character Uni-Code in local storage.

## Run locally

Serve the public directory over HTTP so the browser can load ES modules and JSON.

```sh
python3 -m http.server 8041 --bind 127.0.0.1 --directory public
```

Open [UniScope](http://127.0.0.1:8041/). The student checker, [programme catalogue](http://127.0.0.1:8041/#programmes), [saved list](http://127.0.0.1:8041/#saved) and [district comparison](http://127.0.0.1:8041/#compare) share the same data. No API keys or runtime packages are needed.

## Optional result-sheet import

Use Upload result sheet on Step 1 with a clear upright English PNG, WebP or JPEG image up to 12 MB. The first scan loads the bundled Tesseract.js worker and English recognition model from this site. No cloud account, API key or image upload to a server is needed. The scanner reads labelled values, ignores personal identifiers and never stores the image or raw text. Verify the suggested readings before applying them. Applying a scan replaces the current answers, but keeps the chosen district when the sheet shows none. Missing or unclear fields need manual entry. Check the admission district separately if the slip shows only a district rank.

## Build and verify

Use Node 22 or newer. The browser check needs Chromium and starts its own loopback server.

```sh
npm ci
npm run build
npm run lint
npm run typecheck
npm test
npx playwright install chromium
npm run browser
npm run ocr
```

The build validates the release pair, the offering keys, emblem assets and cutoff coverage, then emits the browser data files and the pure reference evaluator into public/. Vercel uses the Other preset, npm run build and the public output directory. The GitHub Pages workflow uploads public/ directly, so commit regenerated files together with source changes. Nested routes use hashes. Deployment is separate from local verification.

## How to review the results

Try Galle, ET, ICT, 1.6004 and S for all three A/L grades. Enter 30 for the Common General Test and choose Check My Opportunities. Filter to Technology only. There are 18 choices, 9 meeting the latest numerical minimum. Search for 102F to see equality against the 2025/26 minimum. Scores are compared as integer ten-thousandths. A blank score, a missing district, NQC and an absent Uni-Code have distinct meanings.

The two-step form checks subject matches. Attempt history, registration restrictions, certificates and practical tests remain unconfirmed. The latest cutoff count includes programmes meeting both. A missing test or document does not count as a confirmed match. A fourth attempt or a subject failure cannot be overridden by the score. The exam cycle is simulated for each historical replay. Actual exam dates, admission eligibility and special provisions require official verification.

## Data and maintenance

- [Research handoff](docs/uniscope-technology/START-HERE.md), [course analysis](docs/uniscope-technology/Technology-Analysis.md) and [district tables](docs/uniscope-technology/District-Cutoffs.md) are preserved as provided. The app always displays both intakes together.
- Add each verified cycle under docs/uniscope-technology/data and register its source URLs in public/data/releases.json. public/finder.js uses the two most recent exam years. Never reassign a historical Uni-Code. Refresh coverage counts and tests when adding an intake.
- public/checker.js collects the profile. public/technology.mjs is copied from the reference implementation. public/finder.js combines independent evaluations, and public/app.js supplies navigation, filters and comparison views.
- public/degrees.js joins public/programmes.js and public/data/programme-info.json by exact Uni-Code. public/data/awards.json uses handbook course data with institution overrides. The institution locations in public/data/campuses.json refer to the handbook directory, not necessarily the teaching site. See the [2024/25 handbook](https://www.ugc.ac.lk/downloads/admissions/Handbook_2024_25/student_handbook_english.pdf) and [2025/26 handbook](https://www.ugc.ac.lk/downloads/admissions/Handbook_2025_26/student_handbook_english.pdf) for course pages. Individual university references appear in the degree view. Emblem origins are listed in emblem-sources.json. Trincomalee uses its parent university emblem.
- The 2024/25 release has 66 choices and the 2025/26 release has 60. The union is 67 Uni-Codes across 18 institutions. Codes 029W, 070E, 072Y and 085Z remain outside confirmed matches. The earlier 082D and later 141D have separate histories. 121P–126P are earlier-only records.
- Faculty, teaching medium, degree links, detailed career examples and specialisations have uneven source coverage. Confirm any missing details with the institution. The comparison is historical and admission decisions remain with the UGC.
