// True (apparent) solar time = local mean time (UTC + longitude/15 h) + equation of time.
import * as A from 'astronomy-engine';

/** Minutes to add to UTC to get local apparent solar time at `lonDeg` (east positive). */
export function trueSolarOffsetMinutes(utcMs: number, lonDeg: number, latDeg: number): number {
  const date = new Date(utcMs);
  const ha = A.HourAngle(A.Body.Sun, date, new A.Observer(latDeg, lonDeg, 0)); // hours west of meridian
  const apparent = (ha + 12) % 24; // apparent solar clock hour
  const utcHours = (utcMs / 36e5) % 24;
  const mean = (((utcHours + lonDeg / 15) % 24) + 24) % 24;
  let eot = apparent - mean; // hours, normalise to [-12, 12)
  eot = ((eot + 36) % 24) - 12;
  return lonDeg * 4 + eot * 60;
}
