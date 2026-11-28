import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import vercel from '../vercel.json' with { type: 'json' };

// `vite preview` serves the production build with the same security headers as Vercel,
// so the E2E tests run under the real CSP.
const siteHeaders = Object.fromEntries((vercel.headers.find((h) => h.source === '/(.*)')?.headers ?? []).map((h) => [h.key, h.value]));
// upgrade-insecure-requests would break plain-http localhost previews.
siteHeaders['Content-Security-Policy'] = siteHeaders['Content-Security-Policy']?.replace('; upgrade-insecure-requests', '') ?? '';

export default defineConfig({
  plugins: [react()],
  worker: { format: 'es' },
  // Never inline fonts as data: URIs; the CSP allows fonts from 'self' only.
  build: { target: 'es2022', assetsInlineLimit: (file) => (/\.(woff2?|ttf|otf)$/.test(file) ? false : undefined) },
  preview: { headers: siteHeaders },
});
