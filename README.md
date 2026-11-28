# Five Systems of Vietnamese Fortune Reading in One Private Web App
**Laso** is a free, Vietnamese-first web app that draws and explains a person's **Western natal chart**, **Tử Vi**
(Vietnamese school), **Bát Tự**, **Thần số học** (Pythagorean numerology) and **Ma trận 22 năng lượng** (Destiny
Matrix) from one birth form.

**Private by design**. Every calculation runs in the browser. There is no server, no database, no login and no
analytics; the birth data never leaves the device. A **Tổng hợp** view shows where the five systems agree and where
they disagree, with plain-language readings written for people who know nothing about astrology.

---

## Project Features

1. **Five Engines, One Form** – Date, time and place of birth in; five charts out. Solar or lunar date input, unknown
   birth time supported.
2. **Correct Vietnamese Calendar** – The lunar calendar is computed from astronomy (Hồ Ngọc Đức's rules) for 1800–2300,
   with the real historical time zones of Vietnam (UTC+8 before 1968, the South until 1975).
3. **Tử Vi for Beginners** – Palace names as chips, stars coloured by ngũ hành, a plain-language panel for every palace,
   and a "how to read this chart" guide.
4. **Cross-System Synthesis** – A drum-face chart (Đông Sơn style) shows each theme across the five systems; agreement
   needs three systems, opposite labels are shown as disagreement.
5. **Transparent and Safe** – A Phương pháp page and a Về độ tin cậy page; no accuracy percentages, no predictions about
   death, illness or accidents, no financial, medical or relationship advice, no paid remedies.
6. **Works Offline** – Installable PWA, share link in the URL fragment (never sent to a server), summary image drawn in
   the browser.

---

## Project Structure
```
laso/
├── vercel.json                  # Vercel: build command, output folder, security headers (CSP), SPA rewrite
├── package.json                 # npm workspaces + root scripts (dev, build, test, e2e, typecheck)
│
├── web/                         # THE WEB APP (Vite + React)
│   ├── index.html
│   ├── public/                  # Service worker, manifest, icons, robots.txt
│   ├── scripts/
│   │   ├── prerender.mjs        # Prerenders the two content pages for SEO
│   │   └── make-icons.mjs       # Renders the app icons
│   └── src/
│       ├── App.tsx              # Routing, header, share panel
│       ├── main.tsx             # Entry point, service worker registration
│       ├── styles.css           # Design tokens, light and dark theme
│       ├── components/          # Birth form, result tabs, reading cards
│       ├── charts/              # SVG charts: drum face, natal wheel, Tử Vi board, Bát Tự pillars, Ma trận
│       ├── pages/               # Phương pháp, Về độ tin cậy
│       └── services/
│           ├── compute.worker.ts# Runs every engine in a Web Worker
│           ├── useCompute.ts    # React hook for the worker
│           ├── storage.ts       # localStorage + share-link encoding
│           ├── shareImage.ts    # Summary PNG drawn on a canvas
│           └── systems.ts       # Tab and colour metadata per system
│
├── engines/                     # THE CALCULATION ENGINES (pure TypeScript, zod-validated output)
│   └── src/
│       ├── time/                # Vietnamese lunar calendar, historical time zones, true solar time, places
│       ├── western/             # Planets, nodes, Lilith, houses (Placidus, Equal, Whole Sign)
│       ├── tuvi/                # Tử Vi: palaces, 100+ stars, brightness, Tứ Hóa, đại/tiểu hạn
│       ├── bazi/                # Four pillars from exact solar terms, ten gods, đại vận
│       ├── numerology/          # Life path, expression, soul urge, birth grid, personal year
│       └── matrix/              # Destiny Matrix points, love/money lines, chakra table, age cycle
│
├── readings/                    # THE INTERPRETATION TEXTS (see readings/README.md)
│   ├── data/                    # Readings per system (JSON) + Tử Vi glossary for beginners
│   └── src/
│       ├── rules.ts             # Turns engine results into reading keys
│       ├── index.ts             # Lookup with fallbacks, cross-system synthesis
│       └── vocab.ts             # Themes, labels and opposite labels
│
├── tests/
│   └── e2e/                     # Playwright tests under the real CSP (desktop + phone)
│
├── tools/                       # DEV-ONLY SCRIPTS, not part of the app (see tools/README.md)
│   ├── reference-charts/        # Fetch reference charts used by the golden tests
│   ├── fixtures/                # Generate test fixtures (lasotuvi, Swiss Ephemeris)
│   ├── checks/                  # One-off cross-checks (lunar calendar, Bát Tự, iztro)
│   └── data/                    # Build the place list (GeoNames), extract lasotuvi tables
│
└── demo/                        # Screenshots used in this README
```
Unit and golden tests sit next to the code they test (`*.test.ts`).

---

## Engines and Reference Data

Every engine is checked by golden tests against an independent source.

| Engines | Functions | Checked against |
|---|---|---|
| Lunar calendar | Vietnamese lunar date, leap months, Tết | Hồ Ngọc Đức's tables, lunar-javascript, @nghiavuive/lunar_date_vi |
| Western chart | Planets, nodes, Lilith, houses | Swiss Ephemeris (dev only, not shipped) |
| Tử Vi | Every star's palace, brightness, palaces, hạn | 40 charts from [tuvi.cohoc.net](https://tuvi.cohoc.net), lasotuvi, iztro |
| Bát Tự | Pillars, solar terms, đại vận | lunar-javascript |
| Thần số học | Core numbers, birth grid | Hand-worked examples |
| Ma trận | All points, love/money lines, chakra table, age cycle | 13 charts from [bandosao.me](https://bandosao.me/matrix-ca-nhan) |

Reference charts were fetched with made-up birth dates only (`tools/reference-charts/`).

---

## System Architecture
```
birth form ── normalize (time zone, lunar date, hour branch) ──┐
                                                               ▼
                         Web Worker: western · tuvi · bazi · numerology · matrix engines
                                                               │  JSON results (zod schemas)
                                                               ▼
                         readings: rules → keys → texts with fallbacks → synthesis by theme
                                                               │
                                                               ▼
                         React: drum face, charts per system, readings, share link / PNG
```
- **TypeScript** – Engines, readings and app in one typed monorepo (npm workspaces)
- **astronomy-engine** – Sun, Moon and planet positions, solar terms, new moons
- **zod** – Schema for every engine result and every reading entry
- **React + Vite** – The app; charts are hand-written SVG
- **Web Worker** – All calculations off the main thread
- **Vitest + fast-check** – Unit, golden and property tests; **Playwright** – end-to-end tests
- **Vercel** – Static hosting with a strict Content-Security-Policy

---

## Results

| Check | Result |
|---|---|
| Unit, golden and property tests | 402 passing |
| End-to-end tests (desktop + phone, real CSP, offline) | 18 passing |
| Tử Vi vs tuvi.cohoc.net | 40 / 40 charts match on every star position |
| Ma trận vs bandosao.me | 13 / 13 charts match on every point |
| Lighthouse (mobile) | Performance 90–95, Accessibility 100, Best Practices 100, SEO 100 |

---

## Quick Start
```bash
git clone https://github.com/DuyPham72/Laso-VietAstrology-React.git && cd Laso-VietAstrology-React
npm install
npm run dev          # http://localhost:5173
```

---

## Usage
1. Install dependencies (Node 22 or newer)
   ```bash
   npm install
   ```
2. Start the app in development mode
   ```bash
   npm run dev
   ```
3. Run the tests
   ```bash
   npm test             # unit + golden tests
   npm run typecheck
   npx playwright install chromium && npm run e2e   # end-to-end, on the production build
   ```
4. Build the static site (output in `web/dist`) and preview it with the production headers
   ```bash
   npm run build
   npm run preview      # http://localhost:4173
   ```

---

## Deploy to Vercel
1. Push the repository to GitHub.
2. On Vercel, choose **Add New → Project** and import the repository.
3. Keep every setting as it is: **Root Directory** stays the repository root, and `vercel.json` already sets the
   install command (`npm ci`), the build command (`npm run build`), the output folder (`web/dist`), the security
   headers and the SPA rewrite. No environment variables are needed.
4. Click **Deploy**. Every push to `main` becomes the production site; every pull request gets a preview URL.

> The Vercel Hobby plan is for non-commercial use. If the site ever shows ads or takes sponsorship, move to a paid plan.

---

## User Interface
<p align="center">
  <img src="demo/form.png" width="800" style="border-radius:12px; border:1px solid #ddd;" />
</p>

<p align="center"><i>One birth form for all five systems</i></p>

<p align="center">
  <img src="demo/overview.png" width="800" style="border-radius:12px; border:1px solid #ddd;" />
</p>

<p align="center"><i>Tổng hợp: the drum face shows each theme across the five systems</i></p>

<p align="center">
  <img src="demo/tuvi.png" width="800" style="border-radius:12px; border:1px solid #ddd;" />
</p>

<p align="center"><i>Tử Vi board with palace chips, ngũ hành colours and the plain-language panel</i></p>

<p align="center">
  <img src="demo/western.png" width="400" style="border-radius:12px; border:1px solid #ddd;" />
  &nbsp;&nbsp;&nbsp;
  <img src="demo/bazi.png" width="400" style="border-radius:12px; border:1px solid #ddd;" />
</p>

<p align="center"><i>Western natal wheel and Bát Tự pillars</i></p>

<p align="center">
  <img src="demo/matrix.png" width="800" style="border-radius:12px; border:1px solid #ddd;" />
</p>

<p align="center"><i>Ma trận 22 năng lượng</i></p>

<p align="center">
  <img src="demo/phone-overview.png" height="600" style="border-radius:12px; border:1px solid #ddd;" />
  &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
  <img src="demo/phone-tuvi.png" height="600" style="border-radius:12px; border:1px solid #ddd;" />
</p>

<p align="center"><i>Phone, dark theme</i></p>

---

## License
The code and the interpretation texts in `readings/data` are under the [MIT license](LICENSE). The texts were written
new for Laso; none is copied from copyrighted books. Third-party code and data keep their own licenses.

---

## Acknowledgements
Laso builds on [astronomy-engine](https://github.com/cosinekitty/astronomy) (MIT), [zod](https://github.com/colinhacks/zod)
(MIT) and [React](https://react.dev) (MIT). The Tử Vi placement rules are ported from
[lasotuvi](https://github.com/doanguyen/lasotuvi) (MIT, © 2016 doanguyen), with three corrections found against the
verses and [tuvi.cohoc.net](https://tuvi.cohoc.net). Place names come from [GeoNames](https://www.geonames.org)
(CC BY 4.0). Fonts: Be Vietnam Pro and Noto Serif TC (OFL-1.1). The lunar calendar follows the rules published by
Hồ Ngọc Đức. [Swiss Ephemeris](https://www.astro.com/swisseph/) (AGPL) and [iztro](https://github.com/SylarLong/iztro)
are used only by development scripts to produce test fixtures and are not part of the app.
