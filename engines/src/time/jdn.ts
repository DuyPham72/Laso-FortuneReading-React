// Gregorian civil date ↔ Julian Day Number (integer day count, noon-based).
export interface Ymd { y: number; m: number; d: number }

export function jdnFromYmd({ y, m, d }: Ymd): number {
  const a = Math.floor((14 - m) / 12), yy = y + 4800 - a, mm = m + 12 * a - 3;
  return d + Math.floor((153 * mm + 2) / 5) + 365 * yy + Math.floor(yy / 4) - Math.floor(yy / 100) + Math.floor(yy / 400) - 32045;
}

export function ymdFromJdn(jdn: number): Ymd {
  const a = jdn + 32044, b = Math.floor((4 * a + 3) / 146097), c = a - Math.floor((146097 * b) / 4);
  const d = Math.floor((4 * c + 3) / 1461), e = c - Math.floor((1461 * d) / 4), m = Math.floor((5 * e + 2) / 153);
  return { y: 100 * b + d - 4800 + Math.floor(m / 10), m: m + 3 - 12 * Math.floor(m / 10), d: e - Math.floor((153 * m + 2) / 5) + 1 };
}

export const isValidYmd = (v: Ymd) => {
  const r = ymdFromJdn(jdnFromYmd(v));
  return r.y === v.y && r.m === v.m && r.d === v.d;
};
