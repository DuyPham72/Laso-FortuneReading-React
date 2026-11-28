import { describe, expect, it } from 'vitest';
import { TUVI_GLOSSARY, starPlain } from './glossary.js';
import { PALACE_SLUG } from './rules.js';
import stars from '../../engines/src/tuvi/data/stars.json' with { type: 'json' };

const BANNED = [/%/, /tử vong/i, /\bchết\b/i, /qua đời/i, /tuổi thọ/i, /ung thư/i, /bệnh nặng/i, /tai nạn/i, /tai họa/i, /năm hạn/i, /giải hạn/i, /bùa/i, /ly hôn/i, /phá sản/i, /chắc chắn sẽ/i, /xui xẻo/i];
const all = JSON.stringify(TUVI_GLOSSARY);

describe('Tử Vi glossary', () => {
  it('passes the content rules', () => expect(BANNED.filter((r) => r.test(all)).map(String)).toEqual([]));
  it('explains all 12 palaces', () => expect(Object.keys(TUVI_GLOSSARY.palaces).sort()).toEqual(Object.values(PALACE_SLUG).sort()));
  it('star lines refer to real stars', () => {
    const keys = new Set(Object.keys(stars.stars).map((k) => k.replace(/^sao/, '')));
    expect(Object.keys(TUVI_GLOSSARY.stars).filter((k) => !keys.has(k))).toEqual([]);
  });
  it('every star kind used by the engine has a plain meaning', () => {
    const kinds = new Set(Object.values(stars.stars).map((s) => String(s.kind)));
    expect([...kinds].filter((k) => !TUVI_GLOSSARY.starKinds[k])).toEqual([]);
  });
  it('every star gets a line (own or group)', () => {
    expect(Object.entries(stars.stars).filter(([k, s]) => !starPlain(k.replace(/^sao/, ''), s.kind)).map(([k]) => k)).toEqual([]);
  });
  it('all five brightness levels are explained', () => expect(Object.keys(TUVI_GLOSSARY.brightness).sort()).toEqual(['B', 'H', 'M', 'V', 'Đ'].sort()));
});
