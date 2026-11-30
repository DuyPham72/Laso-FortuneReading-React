// Birth data never leaves the browser. localStorage only (may be unavailable: private mode, blocked storage).
import type { BirthInput } from '@laso/engines/time';

const KEY = 'laso:last-input';
/** Birth data is kept at most 15 minutes after it is entered, whether or not the person deletes it. */
export const DATA_TTL_MS = 15 * 60 * 1000;
interface Stored { savedAt: number; input: BirthInput }
function readStored(): Stored | null {
  try { const s = localStorage.getItem(KEY); const v = s ? (JSON.parse(s) as Partial<Stored>) : null; return v && typeof v.savedAt === 'number' && v.input ? (v as Stored) : null; } catch { return null; }
}
/** The last input, if it is younger than 15 minutes; an older (or old-format) record is deleted on the spot. */
export function loadLast(now = Date.now()): BirthInput | null {
  const v = readStored();
  if (!v || now - v.savedAt >= DATA_TTL_MS) { forgetInput(); return null; }
  return v.input;
}
/** When the stored input expires (ms since epoch), or null when nothing is stored. */
export function storedExpiry(): number | null { const v = readStored(); return v ? v.savedAt + DATA_TTL_MS : null; }
export function saveLast(input: BirthInput, now = Date.now()) {
  try { localStorage.setItem(KEY, JSON.stringify({ savedAt: now, input } satisfies Stored)); } catch { /* storage unavailable: nothing to remember */ }
}
/** Remove the personal data only (birth date, time, place, name); display preferences stay. */
export function forgetInput() {
  try { localStorage.removeItem(KEY); } catch { /* nothing stored */ }
}
/** "Xoá dữ liệu của tôi": remove everything NurtuRealm stored on this device. */
export function clearAll() {
  try { for (const k of Object.keys(localStorage)) if (k.startsWith('laso:')) localStorage.removeItem(k); } catch { /* nothing stored */ }
}

// Share links carry the input in the URL fragment (#…), which browsers never send to a server.
const b64url = (s: string) => btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64url = (s: string) => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0)));
export const encodeShare = (input: BirthInput) => `#b=${b64url(JSON.stringify(input))}`;
/** Returns the raw decoded object; it is validated by normalizeBirth in the worker. */
export function decodeShare(hash: string): unknown {
  const m = /^#b=([A-Za-z0-9_-]{1,4000})$/.exec(hash);
  if (!m) return null;
  try { return JSON.parse(unb64url(m[1]!)); } catch { return null; }
}
