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
