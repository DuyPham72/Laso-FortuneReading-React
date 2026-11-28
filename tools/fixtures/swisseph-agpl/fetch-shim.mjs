import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const realFetch = globalThis.fetch;
globalThis.fetch = async (url, opts) => {
  const u = String(url);
  if (u.startsWith('file:') || u.endsWith('.wasm')) {
    const p = u.startsWith('file:') ? fileURLToPath(u) : new URL('./node_modules/@swisseph/browser/dist/swisseph.wasm', import.meta.url);
    return new Response(readFileSync(p), { headers: { 'content-type': 'application/wasm' } });
  }
  return realFetch(url, opts);
};
