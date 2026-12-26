# Performance Report — Messi Legacy V3

**Measured Date:** 2026-12-27  
**Build Tool:** Vite v8.3.4 (`rolldownOptions.output.codeSplitting`)  
**Hardware Tested:** NVIDIA GeForce RTX 4050 Laptop GPU (WebGL 2.0, D3D11) via Chrome DevTools MCP (`1440 × 900` desktop, `502 × 732` portrait mobile-width)

---

## 1. Bundle Chunk Optimization (Before vs After)

| Chunk | Pre-V3 (`011beba`) | V3 Build | Gzip | Notes |
| --- | ---: | ---: | ---: | --- |
| `UniverseStage` / `ExperienceShell` | **1,021.24 kB** | **93.41 kB** | 24.63 kB | **−90.9%** app code chunk |
| `vendor-three` (`three`) | bundled inside stage | 754.61 kB | 190.68 kB | Permanently cached separately |
| `vendor-r3f` (`@react-three/*`) | bundled inside stage | 189.26 kB | 60.24 kB | Cached separately |
| `vendor-motion` (`gsap`, `lenis`) | bundled inside index | 131.50 kB | 49.54 kB | Cached separately |
| `index.js` | 426.91 kB | **323.37 kB** | 101.77 kB | **−24.3%** main entry |
| `index.css` | — | 100.00 kB | 19.91 kB | Single CSS bundle |
| `CreditsPage.js` | 4.89 kB | 5.11 kB | 1.78 kB | Route-split |
| `videos.js` | 15.91 kB | 3.33 kB | 1.19 kB | Shared lazy metadata |
| Build Time | 1.67s (Vercel) | **1.88s** (local) | — | Zero TypeScript errors |

*(Note: Vite's default 500 kB chunk warning still fires solely for the upstream `vendor-three` library chunk.)*

---

## 2. Runtime Frame Rate & Rendering Architecture

- **Single persistent WebGL renderer:** One `<Canvas>` survives all 11 scroll stages and all 4 route changes (`/ → /barcelona → /psg → /inter-miami`).
- **Sustained FPS measured (`window.__MESSI_UNIVERSE_DIAG__.fpsEstimate`):**
  - Argentina Stadium (`entrance`, `reveal`, `moment`, `career`): **144 FPS**
  - Argentina Trophy Museum (9 sculptures, shadows on): **144 FPS**
  - Argentina Kit Vault (4 double-sided photographic vitrines): **144 FPS**
  - Argentina Chapter Portals (4 GLSL energy-gate shaders): **144 FPS**
  - Barcelona, PSG, Inter Miami stadiums: **144 FPS**
  - Portrait viewport (`502 × 732`): **144 FPS**
  - Active heavy scroll / texture decode bursts (`ball`, `gallery`, `timeline` jump): **32–136 FPS**, returning immediately to **144 FPS** once textures settle.
- **Instancing & GPU buffer reuse:**
  - Stadium bowl seats render via a single `InstancedMesh` draw call (`2040` desktop / `1080` tablet / `520` mobile / `840` software desktop), toggled via `visible={showStadiumBowl}` so returning from museum stations causes **zero GPU buffer re-upload hitch**.
  - Continuous stepped bowl terracing uses lightweight low-poly rings underneath the seats so mobile/software tiers still look lush.
- **Idle & visibility throttling:**
  - `frameloop="never"` when the entire 11-stage experience shell is off-screen, browser tab is hidden, or 2D fallback is active.
  - `frameloop="demand"` when `prefers-reduced-motion: reduce` is enabled.
- **Network efficiency:**
  - Initial `/` load makes only **15 HTTP 200 requests** (zero preloaded MP4 video ranges, zero 4xx/5xx, zero `net::ERR_ABORTED`).
  - Video element mounts exclusively when entering Stage 08 (`cinema`).

---

## 3. Adaptive Limits & Honest Note

- **Unverified physical mobile hardware:** Desktop portrait testing (`502 × 732`, Chrome's minimum window width) confirmed responsive framing, zero horizontal overflow, and adaptive camera zoom-out. Real mid-range Android/iOS GPU frame pacing was **not** profiled on physical handheld hardware in this session.
