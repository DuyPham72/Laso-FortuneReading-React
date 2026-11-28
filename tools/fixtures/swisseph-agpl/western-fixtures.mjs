// Dev-only (AGPL Swiss Ephemeris, never shipped): writes golden fixtures for engine-western.
// Run from a folder where `@swisseph/browser` is installed:  node western-fixtures.mjs <out.json>
import './fetch-shim.mjs';
import { writeFileSync } from 'node:fs';
import { SwissEphemeris, Planet } from '@swisseph/browser';
const swe = new SwissEphemeris(); await swe.init();
// Planet enum of the browser build lacks the nodes; use Swiss Ephemeris body ids (SE_MEAN_NODE 10, SE_TRUE_NODE 11, SE_MEAN_APOG 12).
const ID = { MeanNode: 10, TrueNode: 11, MeanApogee: 12 };
const bodies = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto', 'MeanNode', 'TrueNode', 'MeanApogee'];
const charts = [
  ['Hà Nội', 21.025, 105.841, '1990-06-15T02:30:00Z'],
  ['Hồ Chí Minh', 10.823, 106.63, '1970-06-01T04:00:00Z'],
  ['Huế', 16.462, 107.595, '1968-01-29T17:05:00Z'],
  ['Đà Lạt', 11.94, 108.458, '2001-09-11T13:46:00Z'],
  ['Cần Thơ', 10.037, 105.788, '1985-01-21T00:15:00Z'],
  ['Hải Phòng', 20.865, 106.683, '1955-03-03T21:40:00Z'],
  ['Lào Cai', 22.486, 103.97, '2024-02-04T08:46:00Z'],
  ['Paris', 48.853, 2.349, '1999-08-11T10:15:00Z'],
  ['New York', 40.714, -74.006, '1946-06-14T14:54:00Z'],
  ['Sydney', -33.868, 151.207, '1975-10-27T22:00:00Z'],
  ['Buenos Aires', -34.613, -58.377, '2010-07-04T18:30:00Z'],
  ['Quito', -0.229, -78.525, '1932-12-01T05:05:00Z'],
  ['Reykjavík', 64.135, -21.895, '2018-03-20T16:15:00Z'],
  ['Moscow', 55.752, 37.616, '1961-04-12T06:07:00Z'],
  ['Tokyo', 35.69, 139.692, '2030-02-02T23:59:00Z'],
  ['Cape Town', -33.925, 18.424, '1994-05-10T10:00:00Z'],
  ['Tromsø (Placidus undefined)', 69.649, 18.957, '2005-12-21T12:00:00Z'],
];
const out = charts.map(([name, lat, lon, iso]) => {
  const jd = swe.dateToJulianDay(new Date(iso));
  const positions = Object.fromEntries(bodies.map((b) => { const p = swe.calculatePosition(jd, ID[b] ?? Planet[b]); return [b, { lon: p.longitude, speed: p.longitudeSpeed }]; }));
  const p = swe.calculateHouses(jd, lat, lon, 'P'), w = swe.calculateHouses(jd, lat, lon, 'W'), e = swe.calculateHouses(jd, lat, lon, 'A');
  if (positions.MeanNode.lon === positions.Sun.lon) throw new Error('node lookup failed');
  return { name, lat, lon, utc: iso, positions, asc: p.ascendant, mc: p.mc, placidus: p.cusps.slice(1, 13), wholeSign: w.cusps.slice(1, 13), equal: e.cusps.slice(1, 13) };
});
writeFileSync(process.argv[2], JSON.stringify({ source: `Swiss Ephemeris ${swe.version()} (Moshier), @swisseph/browser 1.6.0, generated ${new Date().toISOString().slice(0, 10)}`, charts: out }, null, 1));
console.log('wrote', out.length, 'charts');
