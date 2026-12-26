/**
 * Resolve a file that lives in `public/` so it keeps working no matter where
 * the site is served from (root domain on Vercel, `/repo-name/` on GitHub Pages).
 *
 * Vite exposes `BASE_URL` ("/" by default, "./" with a relative base).
 */
const BASE_URL = import.meta.env?.BASE_URL ?? '/';

export const publicAsset = (path: string): string =>
  `${BASE_URL}${path.replace(/^\/+/, '')}`;
