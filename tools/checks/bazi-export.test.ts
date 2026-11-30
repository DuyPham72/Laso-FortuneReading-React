// Dev-only cross-check, skipped in the normal test run. Exports NurtuRealm's Bát Tự for 1,320 births (random 1901–2099,
// ±2/±20 min around every jie of ten years, and 22:30–01:30) and compares them with lunar-javascript; then
// tools/checks/bazi-xcheck.py compares the same cases with tyme4py, cnlunar and PyEphem.
// Run: BAZI_OUT=/tmp/bazi.json npx vitest run tools/checks/bazi-export.test.ts --silent=false
//      pip install --target <dir> tyme4py cnlunar ephem; PYTHONPATH=<dir> python -X utf8 tools/checks/bazi-xcheck.py /tmp/bazi.json
import { it } from 'vitest';
import { writeFileSync } from 'node:fs';
import * as A from 'astronomy-engine';
import lj from 'lunar-javascript';
import { normalizeBirth } from '../../engines/src/time/index.js';
import { bazi } from '../../engines/src/bazi/index.js';
import { TEN_GODS, TEN_GODS_HAN } from '../../engines/src/bazi/ganzhi.js';

const OUT = process.env.BAZI_OUT!;
const HANOI = { name: 'Hà Nội', lat: 21.025, lon: 105.841, country: 'VN' as const };
let seed = 20261129;
const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);

it.skipIf(!process.env.BAZI_OUT)('export Bát Tự cases and compare with lunar-javascript', { timeout: 120000 }, () => {
  const instants: { utc: number; tag: string }[] = [];
  for (let i = 0; i < 600; i++) instants.push({ utc: Date.UTC(1901, 0, 1) + Math.floor(rnd() * (Date.UTC(2099, 11, 1) - Date.UTC(1901, 0, 1)) / 60e3) * 60e3, tag: 'random' });
  for (const y of [1901, 1925, 1950, 1968, 1984, 2000, 2024, 2033, 2077, 2099])
    for (let k = 0; k < 12; k++) {
      const t = A.SearchSunLongitude((315 + 30 * k) % 360, new Date(Date.UTC(y, 0, 15)), 370)!.date.getTime();
      for (const off of [-20, -2, 2, 20]) instants.push({ utc: Math.floor((t + off * 60e3) / 60e3) * 60e3, tag: `jie${off > 0 ? '+' : ''}${off}` });
    }
  for (let i = 0; i < 240; i++) { // around midnight local (UTC+7): 22:30–01:30
    const day = Date.UTC(1901, 0, 1) + Math.floor(rnd() * 72000) * 864e5;
    instants.push({ utc: day - 7 * 36e5 + (22.5 * 60 + Math.floor(rnd() * 180)) * 60e3, tag: 'midnight' });
  }
  const rows = [], ljBad: string[] = [], yunBad: string[] = [], xkBad: string[] = [];
  for (const { utc, tag } of instants) {
    const w = new Date(utc + 7 * 36e5);
    const gender = rnd() < 0.5 ? 'male' : 'female';
    const m = normalizeBirth({ date: { kind: 'solar', y: w.getUTCFullYear(), m: w.getUTCMonth() + 1, d: w.getUTCDate() }, time: { h: w.getUTCHours(), mi: w.getUTCMinutes() }, gender, place: HANOI, options: { utcOffsetMinutes: 420 } });
    const r = bazi(m);
    const P = r.pillars;
    const row = {
      tag, utc, gender, wall: [w.getUTCFullYear(), w.getUTCMonth() + 1, w.getUTCDate(), w.getUTCHours(), w.getUTCMinutes()],
      year: P.year.han, month: P.month.han, day: P.day.han, hour: P.hour!.han,
      nayin: [P.year.nayinHan, P.month.nayinHan, P.day.nayinHan, P.hour!.nayinHan],
      stages: [P.year.lifeStage, P.month.lifeStage, P.day.lifeStage, P.hour!.lifeStage], voids: r.voidBranches,
      relations: r.relations.map((x) => `${x.kind}|${x.pillars.join('+')}`),
      luck: { forward: r.luck.forward, y: r.luck.start.years, m: r.luck.start.months, d: r.luck.start.days, first: r.luck.periods.map((p) => p.han).slice(0, 3), startYear: r.luck.periods[0]!.startYear },
    };
    rows.push(row);
    // lunar-javascript: year/month from the instant in Beijing time; day/hour from the local wall clock, sect 1
    // (23:00 starts the next day, as NurtuRealm's default).
    const b = new Date(utc + 8 * 36e5);
    const ecB = lj.Solar.fromYmdHms(b.getUTCFullYear(), b.getUTCMonth() + 1, b.getUTCDate(), b.getUTCHours(), b.getUTCMinutes(), 0).getLunar().getEightChar();
    const ecL = lj.Solar.fromYmdHms(w.getUTCFullYear(), w.getUTCMonth() + 1, w.getUTCDate(), w.getUTCHours(), w.getUTCMinutes(), 0).getLunar().getEightChar();
    ecL.setSect(1);
    const want = [ecB.getYear(), ecB.getMonth(), ecL.getDay(), ecL.getTime()];
    const got = [row.year, row.month, row.day, row.hour];
    const tg = (han: string) => TEN_GODS[TEN_GODS_HAN.indexOf(han as never)];
    const tenOk = [['year', ecB.getYearShiShenGan()], ['month', ecB.getMonthShiShenGan()], ['hour', ecL.getTimeShiShenGan()]]
      .every(([k, h]) => (P as Record<string, { tenGod: string | null }>)[k as string]!.tenGod === tg(h as string));
    const hidOk = [[P.year, ecB.getYearHideGan()], [P.month, ecB.getMonthHideGan()], [P.day, ecL.getDayHideGan()], [P.hour!, ecL.getTimeHideGan()]]
      .every(([p, h]) => (p as typeof P.year).hidden.map((x) => x.han).join('') === (h as string[]).join(''));
    const xk = ecL.getDayXunKong() as string; // e.g. 戌亥
    const BR_HAN = '子丑寅卯辰巳午未申酉戌亥', BR_VI = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
    if ([...xk].map((c) => BR_VI[BR_HAN.indexOf(c)]).join() !== r.voidBranches.join()) xkBad.push(`${row.wall.join('-')}: ours ${r.voidBranches.join(' ')} lj ${xk}`);
    const yun = ecB.getYun(gender === 'male' ? 1 : 0, 2);
    const dy = yun.getDaYun().slice(1, 4).map((d: { getGanZhi: () => string }) => d.getGanZhi());
    const lk = row.luck;
    if (yun.isForward() !== lk.forward || yun.getStartYear() !== lk.y || yun.getStartMonth() !== lk.m || yun.getStartDay() !== lk.d || dy.join() !== lk.first.join())
      yunBad.push(`${tag} ${row.wall.join('-')} ${gender}: ours ${lk.forward ? 'thuận' : 'nghịch'} ${lk.y}y${lk.m}m${lk.d}d ${lk.first.join(' ')} | lj ${yun.isForward() ? 'thuận' : 'nghịch'} ${yun.getStartYear()}y${yun.getStartMonth()}m${yun.getStartDay()}d ${dy.join(' ')}`);
    if (want.join() !== got.join() || !tenOk || !hidOk) ljBad.push(`${tag} ${row.wall.join('-')}: ours ${got.join(' ')} lj ${want.join(' ')}${tenOk ? '' : ' [ten gods]'}${hidOk ? '' : ' [hidden]'}`);
  }
  writeFileSync(OUT, JSON.stringify(rows));
  console.log(`exported ${rows.length} cases; lunar-javascript pillar/ten-god/hidden-stem mismatches: ${ljBad.length}`);
  for (const x of ljBad.slice(0, 15)) console.log('  ' + x);
  console.log(`lunar-javascript không vong mismatches: ${xkBad.length}`); xkBad.slice(0, 5).forEach((x) => console.log('  ' + x));
  console.log(`lunar-javascript đại vận mismatches: ${yunBad.length}`);
  for (const x of yunBad.slice(0, 15)) console.log('  ' + x);
});
