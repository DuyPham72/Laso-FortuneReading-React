import { describe, expect, it } from 'vitest';
import { encodeShare, decodeShare } from './storage';
import { normalizeBirth, BirthInputError, type BirthInput } from '@laso/engines/time';

const input: BirthInput = { date: { kind: 'solar', y: 1998, m: 3, d: 21 }, time: { h: 9, mi: 30 }, gender: 'female', name: 'Đặng Thị Thuỷ', place: { name: 'Hà Nội', lat: 21.025, lon: 105.841, country: 'VN' } };

describe('share link', () => {
  it('round-trips Vietnamese text through the URL fragment', () => {
    const hash = encodeShare(input);
    expect(hash).toMatch(/^#b=[A-Za-z0-9_-]+$/);
    expect(decodeShare(hash)).toEqual(input);
  });
  it('rejects anything that is not a share fragment', () => {
    expect(decodeShare('#other')).toBeNull();
    expect(decodeShare('#b=***')).toBeNull();
    expect(decodeShare('#b=' + 'A'.repeat(5000))).toBeNull();
  });
  it('a decoded but malicious payload is stopped by input validation', () => {
    const bad = decodeShare(encodeShare({ ...input, place: { ...input.place, lat: 999 } }));
    expect(() => normalizeBirth(bad)).toThrow(BirthInputError);
  });
});

