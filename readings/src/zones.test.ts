import { expect, it } from 'vitest';
import { destinyMatrix } from '@laso/engines/matrix';
import { MATRIX_ZONES, matrixZoneRequests, MATRIX_POINT_VALUE, karmicLessonsFor, KARMIC_LESSONS, KARMIC_TAILS, karmicTailOf } from './rules.js';
import { read } from './index.js';

it('every matrix zone point reads its own energy text, the two lines share the heart point', () => {
  const r = destinyMatrix({ birth: { y: 1998, m: 3, d: 21 } });
  expect(MATRIX_ZONES.map((z) => z.id)).toEqual(['chan-dung', 'tai-nang', 'an-toan', 'vat-chat', 'duoi-nghiep', 'tai-chinh', 'tinh-duyen', 'dong-nam', 'dong-nu']);
  for (const z of MATRIX_ZONES) for (const x of read(matrixZoneRequests(r, z))) expect(x.fallback).toBe(false);
  expect(MATRIX_POINT_VALUE.heart(r)).toBe(r.love.future.value); // last of the money line = first of the love line
  expect(MATRIX_POINT_VALUE.c1(r)).toBe(r.money.channel.value);
  expect(MATRIX_POINT_VALUE.d1(r)).toBe(r.love.past.value);
});

it('karmic tail lessons match the tail written either way', () => {
  expect(karmicLessonsFor([6, 6, 18]).map((x) => x.name)).toEqual(['ma thuật tình yêu']);
  expect(karmicLessonsFor([15, 5, 8]).map((x) => x.lesson)).toEqual(['Gia đình', 'Đối tác (bạn bè, người xung quanh, bạn đời)']);
  expect(karmicLessonsFor([1, 2, 3])).toEqual([]);
});

// The 26 karmic tails as international sources list them (D+E first), e.g. thematrixofdestiny.com/karmic-tails.
const KNOWN_TAILS = ['18-6-6', '21-10-7', '18-6-15', '15-8-11', '9-15-6', '12-16-4', '6-5-17', '6-8-20', '9-9-18', '21-4-10', '9-12-3', '21-7-13', '12-19-7',
  '3-7-22', '18-3-12', '6-14-8', '9-18-9', '21-10-16', '15-5-8', '18-9-9', '3-22-19', '6-17-11', '3-13-10', '6-20-14', '15-20-5', '9-3-21'];
it('every listed tail is one of the 26 known tails, written from D inwards', () => {
  for (const l of KARMIC_LESSONS) for (const [t] of l.tails) expect(KNOWN_TAILS, t).toContain(t.split('-').reverse().join('-'));
  expect(karmicLessonsFor([5, 20, 15]).map((x) => x.name)).toEqual(['nổi loạn']);
  expect(karmicLessonsFor([15, 6, 18]).map((x) => x.name)).toEqual(['pháp sư hắc ám']);
  expect(karmicLessonsFor([11, 17, 6]).map((x) => x.name)).toEqual(['mất tài năng']);
  expect(karmicLessonsFor([6, 15, 9]).map((x) => x.name)).toEqual(['đam mê, cổ tích']);
});
it('the karmic tail of 19/4/1979 is 4-16-12 from D, 12-16-4 as sources write it', () => {
  const r = destinyMatrix({ birth: { y: 1979, m: 4, d: 19 } });
  expect(r.karmicTail.map((x) => x.value)).toEqual([4, 16, 12]);
});

it('all 26 karmic tails have their text, and a chart finds its own', () => {
  expect(Object.keys(KARMIC_TAILS).sort()).toEqual([...KNOWN_TAILS].sort());
  expect(karmicTailOf(destinyMatrix({ birth: { y: 1998, m: 3, d: 21 } }).karmicTail.map((x) => x.value) as [number, number, number])!.name).toBe('Ma thuật tình yêu');
  expect(karmicTailOf([4, 16, 12])!.name).toBe('Hoàng đế');
});
