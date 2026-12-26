# Media & Asset Audit Report — Messi Legacy V3

**Audit Date:** 2026-12-27  
**Verification Command:** `npm run verify:media` (`tsx scripts/verify-media.ts`) — **Passed (exit 0)**

---

## 1. Canonical Asset Summary

| Asset Type | Verified Count | Disk Size | Exact SHA-256 Duplicates | Status |
| --- | ---: | ---: | ---: | --- |
| Verified Photographs (`public/media/*.webp`) | 33 | 6.12 MB | 0 | Verified byte size, SHA-256 prefix, and WebP intrinsic dimensions |
| Video Posters (`public/media/poster-*.webp`) | 6 | 0.25 MB | 0 | Present & verified |
| Silent Archive Videos (`public/media/*.mp4`) | 6 | 20.38 MB | 0 | Verified SHA-256 prefix, dimensions, duration & silent flag vs `research/video-audit.json` |
| Total `public/media/` Files | 45 | 26.75 MB | 0 | Zero missing or dead R2 URLs |

### Chapter Distribution

| Chapter | Verified Photographs | Verified Silent Videos | Media Honesty Policy |
| --- | ---: | ---: | --- |
| Argentina | 11 | 4 | Includes `arg-2026-highlights` (legacy filename `video-barcelona-highlights.mp4` preserved for SHA-256 continuity after frame inspection confirmed Argentina navy 2026 away kit). |
| FC Barcelona | 10 | 2 | `bar-chelsea` (Camp Nou 2012 UCL semi-final, CC BY 3.0) + `bar-era` animated tribute (CC BY 3.0). |
| Paris Saint-Germain | 4 | 0 | **Photographic only** — zero verified PSG video footage exists in archive; jumbotron displays verified photographic wall explicitly labelled as such. |
| Inter Miami CF | 8 | 0 | **Photographic only** — 2025 Bryan Berlin CC BY-SA 4.0 set; zero fake video players. |

---

## 2. V3 Media Loading & Playback Fix

- **Eliminated aborted MP4 preloads:** Previously, `UniverseStage` and `PinnedVideoStory` mounted `<video preload="metadata">` tags on initial load, triggering Chromium `net::ERR_ABORTED` cancellations. V3 mounts the single shared `<video>` element inside `ExperienceShell.tsx` **only** when the visitor enters Stage 08 (`station === 'cinema'`) and pauses automatically on route switch or stage exit.
- **Verified live video playback:** Stage 08 Video Theatre on `/` loaded `/media/video-argentina-jersey.mp4` (`readyState: 4`), played cleanly (`paused: false`, `currentTime: 0.90s → 7.0s / 15.03s`), and updated the 3D stadium jumbotron `VideoTexture` live with working Play/Pause, Seek, Silent indicator, and Fullscreen controls.
- **Aspect-ratio integrity:** `SpatialGallery`, `HeroPortraitMonolith`, `JerseyExhibition`, and `TimelinePathway` preserve intrinsic image proportions (`width / height`) and use calibrated `emissiveMap` lighting so portraits never turn muddy inside twilight stadiums.

---

## 3. Known Archive Limitations (Disclosed Honestly)

- **PSG archive size:** Only 4 verified CC BY-SA 4.0 PSG photographs exist (zero Barcelona 6–1 PSG photos; quarantined in `research/quarantine.md`). `psg-marseille` is intentionally reused between the hero monolith and the 4-frame Spatial Gallery to avoid padding with wrong-club imagery.
- **No licensed 3D player avatar or official 3D cloth/trophy CAD scans:**
  - Hero portraits use authentic verified photography mounted on architectural monoliths.
  - Kit Vault uses rotating double-sided photographic exhibition vitrines.
  - Trophy Museum uses 9 stylized procedural metallic sculptures explicitly labelled as conceptual representations.
- **Upstream rights on "Project archive" photos:** Preserved with explicit attribution notes inside `src/data/media/images.ts` and `/credits`.
