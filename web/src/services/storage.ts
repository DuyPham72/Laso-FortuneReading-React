// Birth data never leaves the browser. localStorage only (may be unavailable: private mode, blocked storage).
import type { BirthInput } from '@laso/engines/time';

const KEY = 'laso:last-input';
export function loadLast(): BirthInput | null {
  try { const s = localStorage.getItem(KEY); const v = s ? JSON.parse(s) : null; return v?.input ?? v; } catch { return null; } // v.input: records saved by the 15-minute version
}
export function saveLast(input: BirthInput) {
  try { localStorage.setItem(KEY, JSON.stringify(input)); } catch { /* storage unavailable: nothing to remember */ }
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
