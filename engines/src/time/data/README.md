# Place data

`places-vn.json` and `places-world.json` are derived from [GeoNames](https://www.geonames.org/) (CC BY 4.0) by `scripts/build-places.mjs`:

- Vietnam: current provinces (34, after the 2025 merger), historical province names (GeoNames `ADM1H`), the capital and district seats (`PPLC`, `PPLA`, `PPLA2`). Province rows use the area centroid; pick a district town for better precision.
- World: cities from `cities15000` with population ≥ 100,000 or national capitals, with their IANA timezone.

Row format: `[name, searchKeys ('|'-separated, accent-folded), lat, lon, label, ianaZone]`.

Rebuild: download `VN.zip`, `cities15000.zip` and `countryInfo.txt` from https://download.geonames.org/export/dump/, unzip, then
`node tools/data/build-places.mjs <dir>`.
