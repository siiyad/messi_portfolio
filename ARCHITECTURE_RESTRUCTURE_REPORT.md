# Architecture Restructure Report — Messi Legacy V3

**Date:** 2026-12-27  
**Branch:** `feat/messi-legacy-v3-universe`  
**Backup checkpoint tag:** `backup/pre-v3-restructure` (`011beba`)  
**Repository:** `https://github.com/siiyad/messi_portfolio`  
**Production URL:** `https://messi-main.vercel.app/`

---

## 1. Root Problem in Previous Architecture (V2 + Isolated 3D Stage)

Audit of `src/App.tsx`, `src/universe/UniverseStage.tsx`, and `src/pages/ChapterPage.tsx` confirmed why the experience felt disconnected:

1. **Separated layout:** `src/App.tsx` rendered `<UniverseStage chapter={activeChapter} />` above `<AppRoutes />` as two independent vertical siblings inside `<main>`.
2. **Premature renderer shutdown:** `UniverseStage` used an `IntersectionObserver` watching only the initial `100svh` hero box (`height: 100svh; max-height: 1080px`). As soon as a visitor scrolled past the hero (`scrollY > innerHeight`), the renderer halted (`frameloop="never"`) while `13,378 px` of light-paper editorial sections rendered beneath it.
3. **Disconnected camera:** `CameraController.tsx` read `window.scrollY / window.innerHeight` clamped to `[0, 1]` for a small vertical lift on the stadium view only. The 3D camera did not travel with the career story.
4. **Suspense blanking on route switch:** `HeroPortraitMonolith` suspended inside the outer `<Suspense>` wrapper of `StadiumWorld`, causing the entire stadium to briefly disappear when textures changed.
5. **Arena wall collision in Timeline:** The 10-arch `TimelinePathway` extended to `z = -71`, clipping straight through the North stadium seating bowl (`z ≈ -36`) at Stop 6 (`2021 Paris Chapter Opens`).
6. **Uninitialized `InstancedMesh` trailing seats:** `perTier = Math.floor(seatCount / tiers)` left `seatCount % tiers` trailing instances at identity `(0, 0, 0)`, producing a stray white rectangular box in the center of the pitch and museum floor.
7. **Unmounted `<instancedMesh>` reset:** Conditionally unmounting the stadium bowl inside `{showStadiumBowl && ...}` caused a fresh uninitialized `<instancedMesh>` on return from museum stations.

---

## 2. New V3 Unified Persistent Architecture

```text
App (BrowserRouter basename = import.meta.env.BASE_URL)
  └── UniverseProvider (single authoritative scene-state & diagnostic controller)
        ├── ChapterMetaSync (canonical/OG/title synced to https://messi-main.vercel.app)
        ├── SiteNav (fixed dark glass navigation: Argentina | Barcelona | PSG | Inter Miami | Credits)
        ├── <main id="main">
        │     ├── ExperienceShell (active across /, /argentina, /barcelona, /psg, /inter-miami)
        │     │     ├── Single shared <video> element (mounted ONLY on Stage 08 Video Theatre)
        │     │     ├── experience-canvas-rail (position: absolute; inset: 0)
        │     │     │     └── UniverseStage (position: sticky; top: 0; height: 100svh)
        │     │     │           └── Single persistent R3F <Canvas> (NEVER remounts across clubs)
        │     │     │                 ├── SkyDome (club GLSL atmospheric gradient)
        │     │     │                 ├── LightingRig (ambient + hemisphere + shadows + rim + museum spot)
        │     │     │                 ├── AtmosphereParticles (soft radial sprite motes)
        │     │     │                 ├── StadiumWorld (continuous stepped terraces + instanced seats + club architecture + local-Suspense HeroPortraitMonolith)
        │     │     │                 ├── FootballArtifact (32-panel Voronoi sphere, drag/kick/scroll)
        │     │     │                 ├── TrophyMuseum (9 procedural metallic sculptures, category filter)
        │     │     │                 ├── JerseyExhibition (4 club double-sided photographic vitrines)
        │     │     │                 ├── VideoWallStage (shared VideoTexture jumbotron or photo wall)
        │     │     │                 ├── SpatialGallery (curved aspect-preserved photo wall)
        │     │     │                 ├── TimelinePathway (10 illuminated chronological arches in infinity hall)
        │     │     │                 ├── ChapterPortals (4 GLSL energy gateways)
        │     │     │                 └── CameraController (sole camera owner: bespoke intros + 11 stages + scrubbed timeline)
        │     │     └── ExperienceStory (11-stage GSAP ScrollTrigger layer, pointer-events: none wrapper)
        │     │           ├── 01 Enter the Stadium
        │     │           ├── 02 Reveal Lionel Messi
        │     │           ├── 03 The Iconic Moment
        │     │           ├── 04 Career & Verified Records
        │     │           ├── 05 Interactive Football
        │     │           ├── 06 Trophy Museum (horizontal bottom dock)
        │     │           ├── 07 Kit Vault (horizontal bottom dock)
        │     │           ├── 08 Video Theatre (shared MP4 controls / honest photo wall)
        │     │           ├── 09 Spatial Gallery (horizontal bottom dock + lightbox)
        │     │           ├── 10 Career Timeline (240svh scroll-scrubbed runway, 1987–2026)
        │     │           └── 11 Chapter Portals (persistent route transition)
        │     └── CreditsPage (/credits — cohesive dark obsidian colophon)
        └── SiteFooter (obsidian dark footer)
```

---

## 3. Key Structural Fixes

| Area | File(s) | Change |
| --- | --- | --- |
| Single Scene Controller | `src/universe/UniverseContext.tsx` | Centralizes active chapter, 11 story stages, 8 stations, camera overrides, trophy/jersey/gallery/timeline selections, quality profile, and diagnostic state. |
| Sticky Full-Journey Canvas | `src/universe/ExperienceShell.tsx`, `src/universe/UniverseStage.tsx` | Wraps sticky `100svh` canvas inside the entire 11-stage container. Observes the full shell so WebGL stays active through Stage 11 and only pauses when off-screen, tab-hidden, or in 2D mode. |
| Scroll-Driven Camera | `src/universe/CameraController.tsx`, `src/universe/worldConfig.ts` | Four bespoke club intro sequences (Argentina tunnel exit, Barcelona high Camp Nou plunge, PSG low wet corner skim, Inter Miami opposite-flank aerial sweep), per-stage poses, and continuous ScrollTrigger scrubbing across the 10-arch Timeline runway. |
| Zero Wall Clip / Stray Box | `src/universe/StadiumWorld.tsx` | Toggles `visible={showStadiumBowl}` on `<group name="stadium-architecture">` instead of unmounting, initializes all remaining `InstancedMesh` slots to scaled-zero off-scene matrices, and renders continuous stepped concrete bowl terracing underneath colored seats. |
| Unobstructed Exhibit Docks | `src/components/ExperienceStory.tsx`, `src/styles/universe3d.css` | Compact horizontal bottom docks on Stages 06, 07, and 09 keep the full 3D trophy ring, 4 kit vitrines, and curved photo wall unobstructed across desktop viewports. |
| Preserved Legacy Source | `src/pages/ChapterPage.tsx`, `src/components/*` | Existing V2 editorial components preserved on disk rather than destructively deleted. |

---

## 4. Verification Summary

- `npm run typecheck` (`tsc --noEmit`): **exit 0** (0 errors).
- `npm run build` (`vite build`): **exit 0** (1.88s, vendor-chunked).
- Persistent `<Canvas>` DOM identity (`canvas === window.__QA_INITIAL_CANVAS__`): **`true`** across all 11 scroll stages on Argentina and across `/ → /barcelona → /psg → /inter-miami` route transitions.
