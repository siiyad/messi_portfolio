# Messi Legacy — Beyond Football (3D Interactive Universe)

An independent, real-time 3D football universe and documentary exhibition tracing Lionel Messi’s career across **Argentina**, **FC Barcelona**, **Paris Saint-Germain**, and **Inter Miami CF**.

Built by [Siyad](https://siiyad.vercel.app/) on the verified **Messi Legacy V2** editorial codebase (`https://github.com/siiyad/messi_portfolio.git`), upgraded on branch `feature/messi-immersive-3d-experience` with a single-renderer **Three.js + React Three Fiber 9 + Drei + GSAP** stadium universe while preserving every verified photograph, silent video, accessibility standard, and research workflow.

---

## Architecture Highlights

- **Single Persistent WebGL Renderer:** Exactly **one** `<Canvas>` / `WebGLRenderer` runs across all four club routes (`/`, `/argentina`, `/barcelona`, `/psg`, `/inter-miami`) and lazy-unmounts on `/credits`. Render loop automatically pauses (`frameloop="never"`) when scrolled off-screen or when the tab is hidden.
- **Four Architecturally Distinct Procedural 3D Stadiums:**
  1. **Argentina (`/` & `/argentina`) — Estadio Celeste:** Monumental oval bowl, sky-blue/white instanced seating, Sun-of-May golden arch, tensile steel roof halo, floodlights & tunnel entrance.
  2. **FC Barcelona (`/barcelona`) — Blaugrana Amphitheatre:** Asymmetric towering cantilevered bowl, diagonal concrete ribs, Blaugrana alternating seat rings, twilight Mediterranean lighting.
  3. **PSG (`/psg`) — Parc de Lumière:** Sculptural scalloped-rib bowl, crimson perimeter halo roof, wet-sheen night turf pitch, Parisian night spotlights.
  4. **Inter Miami (`/inter-miami`) — Vice Neon Arena:** Rectangular modular American arena, flat neon-pink cantilevered canopies, stylized geometric corner light pylons, twilight Vice sky dome.
- **Eight Interactive 3D Exhibition Stations (Keyboard `1–8`):**
  1. **Stadium** — 4-beat GSAP cinematic tunnel-entrance camera reveal + hero portrait monolith + goals with diamond net geometry + animated LED perimeter ribbon.
  2. **Football** — Procedural 32-panel truncated-icosahedron match sphere (12 pentagons, 20 hexagons) with stitched bump/roughness/clearcoat leather PBR maps, drag spin inertia, hover lift, and kick/bounce impulse.
  3. **Portals** — Four illuminated club gateways with custom GLSL energy-gate shaders; click or use accessible HTML links to dive into another world.
  4. **Kits** — Double-sided rotating photographic kit vitrines displaying verified club imagery (honestly presented as photographic exhibitions, not claimed as 3D cloth scans).
  5. **Trophies** — Sculptural metallic Trophy Rotunda (FIFA World Cup, Copa América, UEFA Champions League, La Liga, Ballon d’Or, European Golden Shoe) separated by International / Club / Individual honours and clearly labelled as stylized procedural sculptures.
  6. **Timeline** — Illuminated 3D chronological runway (`1987 Rosario → 2026 Buenos Aires & Nu Stadium`) with 10 unique verified photographs.
  7. **Gallery** — Curved spatial photo exhibition preserving exact intrinsic aspect ratios, paired with the native accessible `<ImageLightbox />`.
  8. **Cinema** — Curved stadium jumbotron wired to a synchronized `<video>` element (`Play/Pause`, `Seek`, `Fullscreen`, silent indicator, error fallback). PSG & Inter Miami honestly present verified photographic walls instead of faked video.
- **Single Camera Controller:** One `CameraController` coordinates GSAP intro/station transitions, drag orbit damping, scroll drift, and portrait/mobile framing with zero transform fighting.
- **Adaptive Performance & Full 2D Fallback:** Detects `desktop`, `tablet`, `mobile`, and `fallback` profiles (auto-adjusting DPR, instanced seat counts, shadows, and particles), handles WebGL context loss & error boundaries, and provides a rich interactive 2D accessible fallback whenever WebGL is unavailable or selected.
- **Below-the-Fold Documentary Archive:** Preserves Messi Legacy V2’s verified chapters (`IconicMoment`, `ChapterIntro`, `MilestoneRail`, `RecordIndex`, `PinnedVideoStory`, `HonoursWall`, `PhotoArchive`, `HorizontalPhotoStrip`, `ChapterTimeline`, `VideoArchive`, `ChapterConclusion`, `/credits`).

---

## Media Counts (Post Frame-by-Frame Audit)

| Chapter | Verified Photos | Verified Silent Videos |
| --- | ---: | ---: |
| Argentina | 11 | 4 *(includes reassigned `vid2.mp4` 2026 away kit clip)* |
| Barcelona | 10 | 2 *(`bar-chelsea`, `bar-era`)* |
| PSG | 4 | 0 *(photographic chapter)* |
| Inter Miami | 8 | 0 *(photographic chapter)* |

See [MEDIA_AUDIT_REPORT.md](MEDIA_AUDIT_REPORT.md) and [PROJECT_DISCOVERY_REPORT.md](PROJECT_DISCOVERY_REPORT.md) for full provenance, duplicate audit, and discovery evidence.

---

## Stack & Commands

- React 19 · Vite 8 · TypeScript 7 · React Router 7
- Three.js `0.188` · React Three Fiber `9.8` · Drei `10.7`
- GSAP `3.15` · ScrollTrigger · Lenis · Motion · Tailwind CSS v4 · Lucide

```bash
npm ci
npm run dev            # http://localhost:3000
npm run lint           # TypeScript noEmit check
npm run verify:media   # SHA-256, bytes, dimensions & video audit gate
npm run build          # Production build into dist/
npm run preview        # Preview dist/ locally
```

### Optional CLI-Only Gemini Research Pipeline

`GEMINI_API_KEY` is read **strictly** in Node CLI scripts (`scripts/research-messi.ts`) or GitHub Actions secrets — never prefixed `VITE_*` and never bundled into `src/` or `dist/`.

```bash
npm run research:messi -- --help
npm run research:messi -- --dry-run
```

---

## Honesty & Attribution

- Independent editorial project; not affiliated with Lionel Messi, AFA, FC Barcelona, Paris Saint-Germain, or Inter Miami CF.
- Uses verified photography for Messi (no inaccurate 3D human mesh claimed).
- Trophy sculptures are stylized procedural metallic models, not official licensed scans.
- Full credits & licences are available at `/credits`.
