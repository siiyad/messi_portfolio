# Messi Legacy V2

An independent, documentary-grade exhibition about Lionel Messi, told in four
chapters: Argentina, Barcelona, Paris Saint-Germain and Inter Miami.

The site is a React + Vite + TypeScript single-page application. It uses large
photography, serif headlines and restrained motion rather than club-brand
decoration: no crowns, particles, GOAT badges or invented statistics.

## Chapters

| Route | Chapter |
| --- | --- |
| `/` | Argentina (default landing page) |
| `/argentina` | Argentina National Team |
| `/barcelona` | FC Barcelona |
| `/psg` | Paris Saint-Germain |
| `/inter-miami` | Inter Miami CF |
| `/credits` | Sources, licences and editorial method |

Every chapter is a code-split route rendered through the shared
`ChapterPage` layout. Each chapter composes its own documentary sequence from a
chapter-specific order of sections:

- `ChapterHero` — four distinct art directions: Argentina's sky-and-sun split
  stage, Barcelona's deep-blue slab, Paris's night poster and Miami's
  pink-and-black diagonal collage
- `ChapterIntro` — the chapter thesis and its portrait
- `IconicMoment` — split, frame, overlay and stacked photographic moments
- `MilestoneRail` — pinned horizontal milestones with one-shot counters
- `RecordIndex` — the chapter record, measured without embellishment
- `PinnedVideoStory` — pinned, expanding archive film where verified footage exists
- `HonoursWall` — trophies and the seasons they belong to
- `PhotoArchive` — verified photography in a mosaic, with a keyboard-accessible lightbox
- `HorizontalPhotoStrip` — a horizontal photographic strip
- `ChapterTimeline` — a scroll-linked timeline
- `VideoArchive` — attributed silent footage with a native dialog player
- `ChapterConclusion` — the transition into the next chapter
- Shared: `SiteNav`, `SiteFooter`, `PageTransition`, `ImageLightbox`, `CinematicVideoPlayer`

## Stack

- React 19 and React Router 7
- Vite 8 and TypeScript
- GSAP + ScrollTrigger
- Lenis smooth scrolling, with a native-scroll fallback for reduced motion
- Self-hosted Instrument Serif and DM Sans (woff2, preloaded) — no third-party font request
- Tailwind CSS v4 entry point plus the project's editorial CSS layer
- Lucide icons

## Requirements

- Node.js 20 or newer
- npm

## Run locally

```bash
npm ci
npm run dev      # http://localhost:3000
```

## Checks and build

```bash
npm run lint         # TypeScript, no emit
npm run typecheck    # same check, explicit alias
npm run verify:media # hashes, dimensions, posters and video audit
npm run build        # production bundle in dist/
npm run preview      # serve the production bundle
```

`verify:media` is the gate for the canonical manifests in
`src/data/media/`. It checks that every listed photograph and video exists,
matches its recorded byte size and sha256 prefix, has the expected intrinsic
dimensions, and agrees with `research/video-audit.json`.

## Media policy

The archive contains **33 verified photographs** and **six silent videos**:

| Chapter | Photographs | Videos |
| --- | ---: | ---: |
| Argentina | 11 | 3 |
| Barcelona | 10 | 3 |
| PSG | 4 | 0 |
| Inter Miami | 8 | 0 |

PSG and Inter Miami are deliberately photographic. No verified match footage
with a recorded licence was available for those chapters, so the layout does
not dress a still image as video. Media with the wrong club, no recorded source
or an unclear licence is quarantined in `research/quarantine.md` rather than
used as padding.

Every image carries intrinsic dimensions so the browser can reserve space and
avoid layout shift. Photography and footage remain the property of their
respective rights holders; see `/credits` for the full provenance list.

## Optional research refresh (CLI only)

The repository includes a deliberately optional research pipeline for career
records. It never runs in the browser and never uses a `VITE_*` variable.

```bash
# Add GEMINI_API_KEY to .env.local first.
npm run research:messi -- --category=inter-miami
npm run research:messi -- --dry-run
```

- `GEMINI_API_KEY` is read only by the CLI (or a GitHub Actions secret).
- The model response is validated against the strict schema in
  `src/data/research.ts`.
- Proposals are diffed against `research/baseline.json`.
- Only `verified` additions and updates are written to the baseline.
- `review`, `conflict` and `missing` claims stay in the review proposal.
- `research/pending.json` and `research/pending.md` are gitignored.
- When nothing changed, the baseline file is left byte-for-byte identical and
  the scheduled workflow opens no pull request.

The workflow in `.github/workflows/data-refresh.yml` runs every Monday, uploads
the proposal as a workflow artifact, and opens a pull request only when the
baseline actually changed. A human reviews the diff before merging. The
pipeline never edits chapter prose; if an accepted value is repeated in copy,
update `src/data/chapters.ts` in the same review.

### Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `GEMINI_API_KEY` | For research only | CLI/GitHub Actions secret; never browser-exposed |
| `GEMINI_MODEL` | No | Defaults to `gemini-2.5-flash` |
| `APP_URL` | No | Documentation/build URL hint |

## Deployment

The production site is configured for Vercel (`vercel.json`), with a Netlify
configuration (`netlify.toml`) and a GitHub Pages workflow as alternatives.

- **Vercel:** framework `vite`, output `dist`, SPA rewrite to `index.html`.
- **Netlify:** `npm ci && npm run build`, publish `dist`, SPA redirect.
- **GitHub Pages:** `.github/workflows/deploy.yml` builds with
  `BASE_PATH=/messi_portfolio/`. The router reads Vite's `BASE_URL` as its
  basename, so chapter links and the 404 fallback stay inside the project path.

`vite.config.ts` also accepts `BASE_PATH` for any other sub-path deployment.

## Accessibility and motion

- Semantic landmarks, one `h1` per route, skip link and visible focus states.
- Native `<dialog>` lightboxes, video player and mobile menu with focus
  restoration and Escape support.
- Arrow keys for the rope carousel, lightbox and horizontal strip; labelled
  controls for every interactive photograph and video.
- `prefers-reduced-motion` disables scroll-driven reveals, smooth scrolling and
  page transitions while keeping all content visible.
- Axe-core: 0 WCAG 2.2 A/AA violations on all four chapters at 1920 and 390,
  audited with reduced motion so every scroll-revealed section is checked.
- Responsive checks at 320, 390, 768, 1024, 1440 and 1920 px; no horizontal overflow.
- Target production budgets: LCP under 2.5 s, INP under 200 ms and CLS under
  0.1.

## Project structure

```text
src/
  components/        shared chapter, archive, motion and navigation components
  data/
    chapters.ts      chapter copy, stats, honours and timelines
    media/           canonical typed image and video manifests
    research.ts      strict research schema and types
    site.ts          site identity, navigation and footer links
  lib/               scroll, Lenis, metadata, media queries and rope maths
  pages/             route entry points and the shared ChapterPage
public/
  media/             canonical self-hosted photographs, posters and clips
scripts/
  research-messi.ts  optional CLI research refresh
  verify-media.ts    media integrity gate
research/
  baseline.json      accepted, sourced fact baseline
  quarantine.md      excluded media and the rule for future additions
  video-audit.json   ffprobe evidence used by verify:media
```

## Credits

Built by [Siyad](https://siiyad.vercel.app/) as an independent editorial
project. It is not affiliated with Lionel Messi, AFA, FC Barcelona, Paris
Saint-Germain or Inter Miami CF. The full source and licence record is at
[`/credits`](https://siiyad-messi.vercel.app/credits).

Last verified: 12 December 2026.
