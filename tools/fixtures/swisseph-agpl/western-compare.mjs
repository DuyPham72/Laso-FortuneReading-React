// Dev-only: astronomy-engine (MIT, shipped) vs Swiss Ephemeris Moshier (AGPL, NOT shipped).
import './fetch-shim.mjs';
import * as A from 'astronomy-engine';
import { SwissEphemeris, Planet } from '@swisseph/browser';
const swe = new SwissEphemeris(); await swe.init();
const bodies = ['Sun','Moon','Mercury','Venus','Mars','Jupiter','Saturn','Uranus','Neptune','Pluto'];
const aeLon = (b, d) => {
  if (b === 'Moon') return A.EclipticGeoMoon(d).lon;
  const v = A.RotateVector(A.Rotation_EQJ_ECT(d), A.GeoVector(A.Body[b], d, true));
  return A.SphereFromVector(v).lon;
};
const dates = [];
for (let i = 0; i < 15; i++) dates.push(new Date(Date.UTC(1930 + i * 7, (i * 5) % 12, 1 + i * 2, (i * 7) % 24, (i * 13) % 60)));
const worst = Object.fromEntries(bodies.map((b) => [b, 0]));
for (const d of dates) {
  const jd = swe.dateToJulianDay(d);
  for (const b of bodies) {
    const s = swe.calculatePosition(jd, Planet[b]).longitude;
    let diff = Math.abs(aeLon(b, d) - s) * 60; if (diff > 180 * 60) diff = 360 * 60 - diff;
    worst[b] = Math.max(worst[b], diff);
  }
}
console.log('Max |astronomy-engine - Swiss Ephemeris (Moshier)| over 15 dates 1930-2028, arcminutes:');
for (const b of bodies) console.log(`  ${b.padEnd(8)} ${worst[b].toFixed(3)}'  ${worst[b] <= (b === 'Moon' ? 2 : 1) ? 'OK' : 'OVER TOLERANCE'}`);
// houses reference sample (Placidus, Saigon) for later golden fixtures
const h = swe.calculateHouses(swe.dateToJulianDay(new Date(Date.UTC(1990, 5, 15, 3, 30))), 10.7769, 106.7009);
console.log('\nSample houses 1990-06-15 03:30 UTC, Saigon: ASC', h.ascendant.toFixed(3), 'MC', h.mc.toFixed(3));
