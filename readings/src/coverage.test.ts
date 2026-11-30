// Coverage (brief §5): every key the rules can emit must resolve to an entry or an explicit fallback.
// Also guards the content rules of brief §1.4–1.5 on every entry.
import { describe, expect, it } from 'vitest';
import { ENTRIES, resolve, allPossibleKeys, SYSTEMS, type SystemId } from './index.js';

const possible = allPossibleKeys();

describe('coverage', () => {
  for (const sys of Object.keys(SYSTEMS) as SystemId[]) {
    it(`${SYSTEMS[sys]}: all ${possible[sys].length} keys resolve`, () => {
      const missing = possible[sys].filter((k) => !resolve(k));
      expect(missing).toEqual([]);
      const viaFallback = possible[sys].filter((k) => resolve(k)!.key.endsWith('._fallback')).length;
      const exact = possible[sys].filter((k) => resolve(k)!.key === k).length;
      console.info(`[kb] ${sys}: ${possible[sys].length} keys — ${exact} exact, ${possible[sys].length - exact - viaFallback} via general entry, ${viaFallback} via fallback`);
    });
  }

  it('every entry is reachable (no typo keys)', () => {
    const all = Object.values(possible).flat();
    const reachable = new Set(all.map((k) => resolve(k)!.key));
    // System-level "<system>._fallback" entries are safety nets and may be unreachable when coverage is complete.
    expect(ENTRIES.filter((e) => !reachable.has(e.key) && e.key !== `${e.system}._fallback`).map((e) => e.key)).toEqual([]);
  });

  it('families that must never fall back to a generic placeholder resolve to their own entries', () => {
    const strict = Object.values(possible).flat().filter((k) => /^(tuvi\.element\.|tuvi\.amduong\.|matrix\.energy\.|bazi\.day_master\.|tuvi\.star\.|western\.)/.test(k));
    expect(strict.filter((k) => resolve(k)!.key.endsWith('._fallback'))).toEqual([]);
  });

  it('ids and keys are unique', () => {
    expect(new Set(ENTRIES.map((e) => e.key)).size).toBe(ENTRIES.length);
    expect(new Set(ENTRIES.map((e) => e.id)).size).toBe(ENTRIES.length);
  });
});

describe('content rules', () => {
  // Brief §1.4 (no "accuracy %") and §1.5 (no death, lifespan, serious illness, accidents, fear-based
  // "năm hạn", no financial/medical/legal or break-up advice, no paid remedies, no fatalism).
  const BANNED = [/%/, /phần trăm/i, /tử vong/i, /\bchết\b/i, /qua đời/i, /tuổi thọ/i, /ung thư/i, /bệnh nặng/i, /tai nạn/i, /tai họa/i, /đại họa/i,
    /năm hạn/i, /giải hạn/i, /bùa/i, /cúng/i, /ly hôn/i, /chia tay/i, /phá sản/i, /đầu tư vào/i, /chắc chắn sẽ/i, /định mệnh đã/i, /không thể tránh/i, /xui xẻo/i];
  it.each(ENTRIES.map((e) => [e.key, e] as const))('%s', (_k, e) => {
    const text = `${e.title} ${e.summary} ${e.detail}`;
    expect(BANNED.filter((r) => r.test(text)).map(String)).toEqual([]);
    expect(e.source.length).toBeGreaterThan(10);
    expect(e.license_note.length).toBeGreaterThan(5);
  });
});
