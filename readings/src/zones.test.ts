import { expect, it } from 'vitest';
import { destinyMatrix } from '@laso/engines/matrix';
import { MATRIX_ZONES, matrixZoneRequests, MATRIX_POINT_VALUE } from './rules.js';
import { read } from './index.js';

it('every matrix zone point reads its own energy text, the two lines share the heart point', () => {
  const r = destinyMatrix({ birth: { y: 1998, m: 3, d: 21 } });
  expect(MATRIX_ZONES.map((z) => z.id)).toEqual(['chan-dung', 'tai-nang', 'an-toan', 'vat-chat', 'duoi-nghiep', 'tai-chinh', 'tinh-duyen']);
  for (const z of MATRIX_ZONES) for (const x of read(matrixZoneRequests(r, z))) expect(x.fallback).toBe(false);
  expect(MATRIX_POINT_VALUE.heart(r)).toBe(r.love.future.value); // last of the money line = first of the love line
  expect(MATRIX_POINT_VALUE.c1(r)).toBe(r.money.channel.value);
  expect(MATRIX_POINT_VALUE.d1(r)).toBe(r.love.past.value);
});
