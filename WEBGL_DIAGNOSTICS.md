# WebGL Diagnostics Report — Messi Legacy V3

**Audit Date:** 2026-12-27  
**Production URL Audited:** `https://messi-main.vercel.app/`  
**Local Production Build Verified:** `http://127.0.0.1:4173/` (`vite preview`)

---

## 1. Live Pre-V3 Audit Findings (`https://messi-main.vercel.app/`)

Inspection of the live pre-V3 deployment (`011beba`) revealed:

1. **WebGL rendered at top of page only:** One Three.js `r188` `<canvas>` (`1266.4 × 800`) rendered `Estadio Celeste`, then scrolled away at `y = -scrollY` (`y = -3344` at 25% scroll, `y = -13378` at footer).
2. **Quality degradation bug:** The headless/low-core browser probe reported `Auto (mobile)` at `1281 × 800`, dropping `seatCount` to `440`, disabling shadows and antialiasing, and leaving sparse floating seat staircases over a plain cone in `final_step_30.png`.
3. **Aborted media requests:** Mounting multiple `<video preload="metadata">` tags caused Chromium `net::ERR_ABORTED` cancellations on `video-argentina-era.mp4`, `video-argentina-jersey.mp4`, and `video-barcelona-chelsea.mp4` during initial load.
4. **Canonical/OG mismatch:** `<link rel="canonical">` and `og:url` pointed to `https://siiyad-messi.vercel.app/` while the active deployment URL is `https://messi-main.vercel.app/`.
5. **No diagnostic status model:** There was no explicit runtime telemetry distinguishing `loading`, `active`, `low-performance`, `fallback`, `webgl-unavailable`, and `error`.

---

## 2. V3 Diagnostic State System

Implemented in `src/universe/types.ts`, `src/universe/webglProfile.ts`, and `src/universe/UniverseContext.tsx`:

- **Explicit statuses:** `loading` | `active` | `low-performance` | `fallback` | `webgl-unavailable` | `error`
- **Adaptive hardware probe:** Reports `webglVersion`, `rendererName`, `maxTextureSize`, `isSoftwareRenderer`, and selects `desktop` / `tablet` / `mobile` / `fallback` without silently dropping desktop software renderers to stripped mobile geometry.
- **Dev-only UI HUD:** `Diag` button inside `UniverseStage` appears strictly when `import.meta.env.DEV` is true; production visitors never see technical debugging overlays unless entering actual fallback/error mode.
- **Honest fallback & retry:** `UniverseFallback` displays the exact status and reason alongside a working **Retry 3D mode** button (`canvasKey` remount + context reset).
- **Non-intrusive runtime telemetry:** `window.__MESSI_UNIVERSE_DIAG__` publishes throttled camera/FPS/canvas diagnostics (600 ms interval, zero React re-renders inside `useFrame`).

---

## 3. Verified Local V3 Build Diagnostics (`1440 × 900` Chrome DevTools MCP)

| Metric | Measured Value |
| --- | --- |
| `status` | `active` |
| `reason` | `WebGL 2.0 hardware acceleration ready.` |
| `tier` | `desktop` |
| `webglVersion` | `WebGL 2.0` |
| `rendererName` | `ANGLE (NVIDIA, NVIDIA GeForce RTX 4050 Laptop GPU Direct3D11 vs_5_0 ps_5_0, D3D11)` |
| `maxTextureSize` | `16384` |
| `canvasMounted` | `true` (`1427 × 732`, pinned at `y = 0` to `-0.375` across all 11 stages) |
| `contextLost` | `false` |
| `errorMessage` | `null` |
| `texturesReady` | `true` |
| `fpsEstimate` | `144 FPS` sustained across stadiums, trophies, kit vault, gallery, portals, and mobile portrait; `69–136 FPS` during active texture decode transitions |
| 2D Fallback → Retry 3D | `fallbackVisible: true`, `fallbackStatus: "fallback"` → `restoredStatus: "active"`, `restoredCanvasCount: 1` |
| Console errors | **0** |
| Console warnings | 2 Three.js r188 upstream deprecations inside R3F (`THREE.Clock`, `PCFSoftShadowMap`) |
| HTTP 4xx/5xx / aborted media on load | **0** (15 requests on initial `/` load, zero MP4 preloads until Stage 08) |

---

## 4. Vercel Project & Deployment Audit

| Field | Value (from Vercel MCP) |
| --- | --- |
| Project ID | `prj_eR4aIUOUzwLaNC4gcoVkV0nfMtFV` |
| Project Name | `messi-main` |
| Team | `Siyad` (`siyad4`, `team_GkhJRiaGpGSChmNskCZHzc17`) |
| Connected GitHub Repo | `siiyad/messi_portfolio` |
| Production Branch | `main` |
| Verified Domains | `messi-main.vercel.app`, `siiyad-messi.vercel.app` |
| Pre-V3 Production Deployment | `dpl_5VoJL85oco1tSfN7oGSV7qBD8KRe` (`READY`, commit `011beba`) |
| Build Command / Output | `npm run build` → `dist` (`vercel.json`: `installCommand: "npm ci"`, SPA rewrite excluding `/assets/` and `/media/`) |
| Node Runtime | `26.x` |
| Environment Variables | None configured on Vercel (optional `GEMINI_API_KEY` remains strictly local / GitHub Actions only) |
