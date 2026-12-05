# Five Systems of Vietnamese Fortune Reading in One Private Web App
**NurtuRealm** (nurture + realm: a space for the inner self to grow) is a free, Vietnamese-first web app that draws and explains a person's **Tử Vi** (Vietnamese school),
**Western natal chart**, **Thần số học** (Pythagorean numerology), **Ma Trận Định Mệnh** (Destiny Matrix) and
**Bát Tự** from one birth form.

**Private by design**. Every calculation runs in the browser. There is no server, no database, no login and no
analytics; the birth data never leaves the device. A **Tổng hợp** view shows where the five systems agree and where
they disagree, with plain-language readings written for people who know nothing about astrology.

---

## Project Features

1. **Five Systems, One Form** – Tử Vi, Western, Numerology, Destiny Matrix and Bát Tự.
2. **Accurate Lunar Calendar** – Astronomical, with Vietnam's historical time zones.
3. **A Reading for Every Case** – Over 1,600 results, each with its own text.
4. **Beginner and Expert Views** – Guides for newcomers; full tables and options for experts.
5. **Easy to Scan** – Plain-language headings, the technical name below, a tip, details on tap.
6. **Where Systems Agree** – A drum shaded by agreement, every shared trait listed by theme.
7. **Bronze Look** – Shades of bronze only (60-30-10), light and dark themes, AA contrast.
8. **Vietnamese Numerology** – Vietnamese vowels (Y included), every step shown.
9. **Private and Offline** – Runs in the browser: no server, no login, installable.
10. **Transparent and Safe** – Method pages; no health, money or death predictions.
11. **Vietnamese and English** – Vietnamese by default, English with one tap (`?lang=en`): readings, charts and guides in plain English. The screenshots below show the English mode.

---

## Project Structure
```
NurtuRealm-FortuneReading-React/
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
│       ├── App.tsx              # Routing, header
│       ├── main.tsx             # Entry point, service worker registration
│       ├── styles.css           # Design tokens (bronze palette, system colours), light and dark theme
│       ├── components/          # Birth form, result tabs, colour-coded reading cards
│       ├── charts/              # SVG charts: drum face, Tử Vi board, natal wheel, numerology drum, Ma Trận, Bát Tự
│       ├── pages/               # Phương pháp, Về độ tin cậy
│       └── services/
│           ├── compute.worker.ts# Runs every engine in a Web Worker
│           ├── useCompute.ts    # React hook for the worker
│           ├── storage.ts       # localStorage only
│           └── systems.ts       # Tab order, ring order and colour per system
│
├── engines/                     # THE CALCULATION ENGINES (pure TypeScript, zod-validated output)
│   └── src/
│       ├── time/                # Vietnamese lunar calendar, historical time zones, true solar time, places
│       ├── tuvi/                # Tử Vi: palaces, 109 stars, brightness, Tứ Hóa, đại/tiểu hạn
│       ├── western/             # Planets, nodes, Lilith, houses (Placidus, Equal, Whole Sign)
│       ├── numerology/          # 7 core numbers, karmic debt, birth grid and arrows, personal year
│       ├── matrix/              # Destiny Matrix points, love/money lines, chakra table, age cycle
│       └── bazi/                # Four pillars from exact solar terms, ten gods, đại vận
│
├── readings/                    # THE INTERPRETATION TEXTS (see readings/README.md)
│   ├── data/                    # Readings per system (JSON) + Tử Vi glossary (12 palaces, 109 stars)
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
│   ├── checks/                  # Cross-checks (lunar, Bát Tự, iztro), 60/30/10 colour check, UI scan (contrast, overflow)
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
| Tử Vi | Every star's palace, brightness, palace stems, hạn, lưu niên | 40 charts from [tuvi.cohoc.net](https://tuvi.cohoc.net), lasotuvi, iztro |
| Western chart | Planets, nodes, Lilith, houses, dignities, house rulers, aspect grid | Swiss Ephemeris (dev only, not shipped) |
| Thần số học | 7 core numbers, karmic debt, birth/name/combined charts, pinnacles, challenges | Hand-worked Vietnamese worksheets (3 people, every step) |
| Ma Trận Định Mệnh | All points, love/money lines, chakra table, age cycle | 13 charts from [bandosao.me](https://bandosao.me/matrix-ca-nhan) |
| Bát Tự | Pillars, ten gods, đại vận, life stages, không vong, hợp/xung | lunar-javascript, tyme4py, cnlunar, PyEphem |

Reference charts were fetched with made-up birth dates only (`tools/reference-charts/`).

---

## System Architecture
<p align="center">
  <img src="demo/architecture.svg" width="900" />
</p>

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
| Unit, golden and property tests | 1,591 passing |
| End-to-end tests (desktop + phone, real CSP, offline) | 37 passing |
| Reading coverage | 1,675 / 1,675 possible results have their own text |
| English mode | 633 / 633 reading texts and the Tử Vi glossary in plain English |
| Tử Vi vs tuvi.cohoc.net | 40 / 40 charts match on every star position |
| Thần số học vs hand-worked worksheets | 3 / 3 people match on all 7 numbers |
| Ma Trận Định Mệnh vs bandosao.me | 13 / 13 charts match on every point |
| Bát Tự vs lunar-javascript, tyme4py, PyEphem | 1,320 / 1,320 charts match (pillars, đại vận, life stages, relations) |
| Tử Vi palace stems and lưu niên vs iztro | 399 / 399 charts match |
| Lighthouse (mobile) | Performance 90–95, Accessibility 100, Best Practices 100, SEO 100 |

---

## Quick Start
```bash
git clone https://github.com/DuyPham72/NurtuRealm-FortuneReading-React.git && cd NurtuRealm-FortuneReading-React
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

## User Interface
<p align="center">
  <img src="demo/form.png" width="800" style="border-radius:12px; border:1px solid #ddd;" />
</p>

<p align="center"><i>One birth form for all five systems, under the Ngọc Lũ drum mark</i></p>

<p align="center">
  <img src="demo/overview.png" width="800" style="border-radius:12px; border:1px solid #ddd;" />
</p>

<p align="center"><i>Tổng hợp: the drum shaded by agreement across every reading, agreement lines, and each theme's readings with their own symbols</i></p>

<p align="center">
  <img src="demo/tuvi.png" width="800" style="border-radius:12px; border:1px solid #ddd;" />
</p>

<p align="center"><i>Tử Vi board: tam hợp and xung chiếu lines from the selected palace, ngũ hành colours, the palace's readings, đại hạn and tiểu hạn</i></p>

<p align="center">
  <img src="demo/western.png" width="400" style="border-radius:12px; border:1px solid #ddd;" />
  &nbsp;&nbsp;&nbsp;
  <img src="demo/numerology.png" width="400" style="border-radius:12px; border:1px solid #ddd;" />
</p>

<p align="center"><i>Bản đồ sao: one point at a time, here the Moon in its sign, house and aspects; and Thần số học</i></p>

<p align="center">
  <img src="demo/matrix.png" width="400" style="border-radius:12px; border:1px solid #ddd;" />
  &nbsp;&nbsp;&nbsp;
  <img src="demo/bazi.png" width="400" style="border-radius:12px; border:1px solid #ddd;" />
</p>

<p align="center"><i>Ma Trận Định Mệnh: one zone lit, Rider–Waite card behind each energy; Bát Tự: the month pillar and its own reading</i></p>

<p align="center">
  <img src="demo/phone-overview.png" height="600" style="border-radius:12px; border:1px solid #ddd;" />
  &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
  <img src="demo/phone-tuvi.png" height="600" style="border-radius:12px; border:1px solid #ddd;" />
</p>

<p align="center"><i>Phone, dark theme: warm graphite surfaces, bronze accents, the pinned strip of choices above the readings</i></p>

---

## License
NurtuRealm is source-available for **non-commercial use only**.

- **Code:** [PolyForm Noncommercial 1.0.0](LICENSE). You may read, study, change and run it for personal,
  educational, research or non-profit purposes. Any commercial use is not allowed, including deploying it as
  your own website with ads, paid features or any other way of making money.
- **Interpretation texts and glossary** (`readings/data`): [CC BY-NC 4.0](LICENSE-CONTENT). Share and adapt
  them with credit, never for commercial purposes. The texts were written new for NurtuRealm; none is copied from
  copyrighted books.
- **Third-party code, fonts and data** keep their own licenses: see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
- Versions released earlier under the MIT license remain under MIT.

For commercial use, contact the author for a separate license.

---

## Acknowledgements
NurtuRealm builds on [astronomy-engine](https://github.com/cosinekitty/astronomy) (MIT), [zod](https://github.com/colinhacks/zod)
(MIT) and [React](https://react.dev) (MIT). The Tử Vi placement rules are ported from
[lasotuvi](https://github.com/doanguyen/lasotuvi) (MIT, © 2016 doanguyen), with three corrections found against the
verses and [tuvi.cohoc.net](https://tuvi.cohoc.net). Place names come from [GeoNames](https://www.geonames.org)
(CC BY 4.0). Fonts: Be Vietnam Pro and Noto Serif TC (OFL-1.1). The lunar calendar follows the rules published by
Hồ Ngọc Đức. [Swiss Ephemeris](https://www.astro.com/swisseph/) (AGPL) and [iztro](https://github.com/SylarLong/iztro)
are used only by development scripts to produce test fixtures and are not part of the app.
