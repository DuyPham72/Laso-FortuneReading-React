# Development Tools
Scripts used while building and checking NurtuRealm. **None of them is part of the app** or the Vercel build. They have their
own dependencies: run `npm install` inside `tools/` first.

---

## Folders
```
tools/
├── reference-charts/            # Reference charts for the golden tests (made-up birth dates only)
│   ├── fetch-cohoc.mjs          # Tử Vi charts from tuvi.cohoc.net  → raw/cohoc/
│   ├── fetch-bandosao.mjs       # Ma trận charts from bandosao.me (Playwright) → raw/bandosao/
│   └── solve-matrix.mjs         # Searches for Ma trận formulas that fit every fetched chart
│
├── fixtures/                    # Test fixtures from other implementations
│   ├── lasotuvi-fixtures.py     # Tử Vi charts from lasotuvi (Python)
│   └── swisseph-agpl/           # Western chart fixtures from Swiss Ephemeris (AGPL, dev only)
│
├── checks/                      # One-off cross-checks kept for reference
│   ├── lunar-*.mjs              # Vietnamese lunar calendar vs other libraries and history
│   ├── bazi-check.mjs           # Solar terms and pillars vs lunar-javascript
│   └── tuvi-iztro.mjs           # What iztro gives for Vietnamese births
│
├── data/
│   ├── build-places.mjs         # Builds engines/src/time/data/places-*.json from GeoNames
│   └── extract-lasotuvi.py      # Extracts star and brightness tables from lasotuvi
│
└── screenshots.mjs              # README screenshots (needs `npm run build && npm run preview`)
```

---

## Usage
```bash
cd tools && npm install
npm run lunar                # lunar calendar cross-checks
npm run charts:cohoc         # fetch Tử Vi reference charts
npm run charts:bandosao      # fetch Ma trận reference charts
node data/build-places.mjs <folder with VN.txt, cities15000.txt, countryInfo.txt>
```
Fetched charts land in `reference-charts/raw/` (ignored by Git); the golden fixtures built from them live next to the
engines (`engines/src/tuvi/golden-cohoc.json`, `engines/src/matrix/golden-bandosao.json`).
