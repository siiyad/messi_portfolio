# Browser QA Report — Messi Legacy V3

**QA Date:** 2026-12-27  
**Tooling:** Chrome DevTools MCP (`evaluate_script`, `take_screenshot`, `list_console_messages`, `list_network_requests`, `resize_page`) + Antigravity Browser Subagent (live pre-V3 baseline audit).  
**Target Tested:** Local production build (`http://127.0.0.1:4173/`, `vite preview`).  
**Note on Screen Recordings:** Direct MP4/WebM screen-recording export was not available via the Chrome DevTools MCP toolset in this session; verification used timed multi-stage telemetry sampling and high-resolution viewport screenshots across every station and club world.

---

## 1. Acceptance Gates Verification Matrix

| Gate | Requirement | Result | Evidence |
| --- | --- | --- | --- |
| **GATE 1 — Architecture** | Unified persistent 3D shell across entire story | **PASS** | `canvas === window.__QA_INITIAL_CANVAS__` returned `true` across all 11 scroll stages (`entrance` → `portals`). |
| **GATE 2 — 3D** | Stadium, ball, trophies, kits, gallery, timeline, portals | **PASS** | All 7 exhibition stations visually inspected via screenshots; zero missing models, zero stray white seat box after regression fix, Olympic Gold medal upright, zero wall clip in Timeline Stop 6. |
| **GATE 3 — Scrolling** | 3D camera moves across whole narrative, canvas stays pinned | **PASS** | `canvasY` remained `0` (`-0.375` at bottom of Portals) from `scrollY = 0` to `scrollY = 7994`; camera moved uniquely across all 11 stages (`[7.6, 4.9, 19.6]` → `[0, 4.34, 16.4]` → `[0.49, 2.56, -29.6]` → `[0, 3.8, 16.5]`). |
| **GATE 4 — Media** | Unique verified photos & working silent video | **PASS** | `npm run verify:media` passed (33 photos, 6 videos, 6 posters, 0 duplicates). Stage 08 Video Theatre loaded `/media/video-argentina-jersey.mp4` (`readyState: 4`) and played live inside the 3D jumbotron (`0:07 / 0:15`, `paused: false`). |
| **GATE 5 — Content** | Reconciled career stats & professional editorial copy | **PASS** | Argentina 208/126 reconciled vs Reuters Aug 2026 207/125; Barcelona 35 official (34 matchday); Inter Miami 126/107, 3× MLS MVP (2024–2026) & 2× Golden Boot. |
| **GATE 6 — Navigation** | All 4 clubs + Credits + persistent canvas | **PASS** | Header nav transitions `/ → /barcelona → /psg → /inter-miami` returned `sameCanvas: true`, distinct club headlines (`AN ERA THAT CHANGED THE GAME.`, `A DIFFERENT SHADE OF BLUE.`, `A NEW CITY. A NEW CHAPTER.`), and canonical URLs under `https://messi-main.vercel.app/`. |
| **GATE 7 — Performance** | Adaptive profile, lazy video, chunk split, FPS | **PASS** | `144 FPS` sustained on RTX 4050 WebGL 2.0; `ExperienceShell` chunk dropped to `93.41 kB` (`24.63 kB` gzip). Physical handheld mobile FPS noted as unverified on device. |
| **GATE 8 — Accessibility** | 2D fallback, Retry 3D, contrast, DOM timeline, keyboard | **PASS** | 2D fallback toggle rendered `.universe-fallback-shell` (`status: "fallback"`), Retry 3D restored `status: "active"` (`1` canvas). `/credits` measured `rgb(247, 245, 239)` on `rgb(7, 11, 18)`. Full `<ol class="sr-only">` timeline & keyboard navigation intact. |
| **GATE 9 — Deployment** | Live site verified after deploy | **Pending Push** | Verified pre-V3 Vercel project (`dpl_5VoJL85oco1tSfN7oGSV7qBD8KRe`, `main`); post-push live check runs immediately after pushing V3 to `origin/main`. |
| **GATE 10 — Browser Proof** | Screenshots, telemetry, console, network | **PASS** | 0 console errors, 0 HTTP 4xx/5xx, 0 aborted media fetches across 49 requests; 2 upstream R3F/Three r188 deprecation warnings noted. |

---

## 2. Bugs Found During Browser QA & Fixed Before Completion

1. **Stray white box at `(0, 0, 0)`:** Trailing uninitialized `InstancedMesh` slots (`seatCount % tiers`) rendered at identity matrix. Fixed by explicitly zero-scaling all trailing indices `while (idx < seatCount)`.
2. **White box regression when returning from museum stations:** Conditional unmounting of `<instancedMesh>` caused fresh identity matrices on remount. Fixed by toggling `visible={showStadiumBowl}` on the architecture `<group>` instead of unmounting.
3. **Timeline Stop 6 stadium wall collision:** `TimelinePathway` (`z = -71`) intersected the North seating bowl (`z = -36`). Fixed by hiding the stadium bowl during dedicated museum wings (`trophies`, `jerseys`, `gallery`, `timeline`, `portals`).
4. **Olympic Gold medal rotated flat:** Fixed cylinder rotation to `[Math.PI / 2, 0, 0]` so the medallion faces upright.
5. **Exhibit dock CSS cascade overlap:** `.story-panel` overrode `.story-panel--dock` width when placed earlier in `src/styles/universe3d.css`. Moved `.story-panel--dock` below `.story-panel`, freeing all 9 trophies, 4 kits, and the curved gallery.
6. **Square particle motes:** Replaced default GL square points with a soft radial gradient `CanvasTexture` sprite in `AtmosphereParticles.tsx`.
7. **Dark text on dark `/credits` background:** Added explicit high-contrast light overrides for `.credits` headings, strong labels, links, and borders.
