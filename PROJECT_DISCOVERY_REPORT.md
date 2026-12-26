# Project Discovery Report — Messi Legacy

**Date:** 2026-12-27  
**Selected authoritative workspace:** `C:\Users\mhd siyad\Downloads\messi-main\messi-main`  
**Selected GitHub origin:** `https://github.com/siiyad/messi_portfolio.git`  
**Preserved backup branch / commit:** `main` remains untouched at `c8f87cb` (`fix: restore PSG video entries with proper en-dash encoding`).  
**New active feature branch:** `feature/messi-immersive-3d-experience` (with checkpoint commit preserving the pre-existing Messi Legacy V2 working tree).

---

## 1. Drives & Locations Inspected

Logical drives detected via `Get-CimInstance Win32_LogicalDisk`:
- `C:\` (Windows, 320.87 GB total, ~21.99 GB free)
- `D:\` (Freelance, 188.42 GB total, ~179.81 GB free)
- `G:\` was **not mounted / not present** on this system at discovery time (verified via `Get-PSDrive`, `Win32_LogicalDisk`, `net use`, and `subst`).

User and project locations scanned (excluding `node_modules`, `.git`, `.vite`, `dist`, `build`, `.next`, `vendor`, caches, and system directories):
- `C:\Users\mhd siyad\Desktop`
- `C:\Users\mhd siyad\Documents`
- `C:\Users\mhd siyad\Downloads`
- `C:\Users\mhd siyad\Projects`
- `C:\Users\mhd siyad\source`
- `C:\Users\mhd siyad\OneDrive` (`Desktop`, `Documents`)
- `C:\Users\mhd siyad\.gemini\antigravity\scratch`
- `C:\Users\mhd siyad\AntigravityProjects`
- `C:\Users\mhd siyad\openCode projects`
- `C:\Users\mhd siyad\profadefila-clone`
- `C:\Users\mhd siyad\vite-project`
- `C:\Users\mhd siyad\siyad-portfolio-v2`
- `D:\` (`Desktop`, `Documents`, `Downloads`, `Projects`)

No unrelated projects (`cr7-legacy`, `siyad-portfolio-v2`, `siyad-portfolio-main`, `profadefila-clone`, `cyber-core-3d`) were selected or modified.

---

## 2. Candidate Projects & Archives Found

| # | Local Path | Git / Remote | Branch / Latest Commit | Dirty Status | Latest Mod Time | `src/` Files | `public/` Files | `.env.local` | Key Markers |
| --- | --- | --- | --- | --- | --- | ---: | ---: | --- | --- |
| **1 (SELECTED)** | `C:\Users\mhd siyad\Downloads\messi-main\messi-main` | **Yes** — `https://github.com/siiyad/messi_portfolio.git` (matches `origin/main` `c8f87cb`) | `main` @ `c8f87cb` (`2026-12-11 16:47:29 +0530`) | **Yes** — 100 modified/deleted/untracked paths (Messi Legacy V2 rewrite) | **2026-12-12 09:14:47** | 49 | 50 (33 verified photos + 6 silent videos + 6 posters + 3 self-hosted woff2 fonts + favicon/apple-touch-icon) | **Yes** (`GEMINI_API_KEY`, `GEMINI_MODEL` present; gitignored) | `src/App.tsx`, `src/pages/ChapterPage.tsx`, `src/components/heroes/{Argentina,Barcelona,Miami,Paris}Hero.tsx`, `CurvedRopeCarousel.tsx`, `CinematicVideoPlayer.tsx`, `PinnedVideoStory.tsx`, `PhotoArchive.tsx`, `ChapterTimeline.tsx`, `HonoursWall.tsx`, `MilestoneRail.tsx`, `RecordIndex.tsx`, `src/data/media/{images,videos}.ts`, `scripts/{verify-media,research-messi}.ts`, `research/{baseline.json,quarantine.md,video-audit.json}`, `@google/genai` |
| 2 | `C:\Users\mhd siyad\Downloads\messi_portfolio_final\messi_portfolio` | No `.git` | N/A | N/A | 2026-12-12 08:07:09 | 29 | 70 | No | Older pre-V2 codebase (`version: 2.0.0`, `src/data/messi.ts`, `src/lib/motion.ts`, `src/components/heroes/ClubHeroes.tsx`, `EditorialStorytelling.tsx`, `PinnedVideoSection.tsx`, `VideoPlayer.tsx`, `RopeCarouselSection.tsx`). Contains extra un-manifested files (`arg-11..13`, `bar-13..18`, `mia-09,10,13`, `stadium-*.webp`) and quarantined files (`crest-*`, `trophy-*`, `hero_*`). |
| 3 | `C:\Users\mhd siyad\Downloads\messi_portfolio_animated\messi_portfolio` | No `.git` | N/A | N/A | 2026-12-12 07:52:09 | 29 | 70 | No | Nearly identical to #2 (`messi_portfolio_final`). SHA-256 diff shows only 2 differing files: `src/data/messi.ts` and `src/components/Navbar.tsx`. |
| 4 | `C:\Users\mhd siyad\Downloads\messi_portfolio_transformed\messi_portfolio` | No `.git` | N/A | N/A | 2026-12-12 07:27:52 | 27 | 70 | No | Earlier snapshot of #2/#3; missing `src/lib/motion.ts` and `src/components/EditorialStorytelling.tsx`; 13 files differ from `final`. |
| Archive A | `C:\Users\mhd siyad\Downloads\messi_portfolio_final.zip` (31.62 MB, 117 entries) | ZIP archive | N/A | Read-only preserved | 2026-12-12 08:05:15 | — | — | — | Matches `messi_portfolio_final` structure; NOT extracted or modified. |
| Archive B | `C:\Users\mhd siyad\Downloads\messi-main\messi-main.zip` (230.86 MB, 11,831 entries) | ZIP archive | N/A | Read-only preserved | 2026-12-12 06:55:26 | — | — | — | Earlier archive containing `.git` snapshot of `messi-main`; NOT extracted or modified. |

---

## 3. Why `messi-main\messi-main` Was Selected

Evaluating strictly against the discovery priority rules:

1. **Correct GitHub repository origin:** Only `C:\Users\mhd siyad\Downloads\messi-main\messi-main` is a live Git repository pointing to `https://github.com/siiyad/messi_portfolio.git`, verified read-only via `git ls-remote` (`c8f87cbab721a59544d2d68a930878a622438bd7` matches local `HEAD`).
2. **Complete React + TypeScript project structure:** React 19, Vite 8, TypeScript 7, React Router 7, Tailwind CSS v4, GSAP 3.15, Lenis 1.3, Motion 12, Lucide, `@google/genai` (CLI only), self-hosted fonts (`Instrument Serif`, `DM Sans`).
3. **Most complete & authentic Messi implementation:** Working tree contains **Messi Legacy V2** (49 `src/` files vs. 27–29 in the non-git copies), Argentina-first landing route (`/`), four dedicated club routes (`/argentina`, `/barcelona`, `/psg`, `/inter-miami`) plus `/credits`, native `<dialog>` lightbox & video player, keyboard accessibility, and recorded QA pass (`reports/qa/qa-check-2026-12-12.txt`: 0 axe-core WCAG 2.2 A/AA violations at 1920 and 390 px, LCP 552–564 ms, CLS 0.0000).
4. **Latest modifications:** Newest source/report edits (`2026-12-12 09:14:47`) are more than 1 hour newer than `messi_portfolio_final` (`08:07:09`).
5. **Verified media & quarantine discipline:** 33 verified photographs + 6 silent videos verified by SHA-256, byte size, dimensions, and `ffprobe` via `npm run verify:media`, with quarantined wrong-club/uncredited images documented in `research/quarantine.md`.
6. **Preserved secrets & research workflow:** Contains `.env.local` (gitignored; `GEMINI_API_KEY` + `GEMINI_MODEL` — never read/printed/exposed to frontend), `scripts/research-messi.ts`, `research/baseline.json`, and `.github/workflows/data-refresh.yml`.

### Note on Alternative Candidates (Preserved Untouched)
- `messi_portfolio_final`, `messi_portfolio_animated`, `messi_portfolio_transformed`, `messi_portfolio_final.zip`, and `messi-main.zip` were **not deleted, overwritten, or modified**.
- Useful animation patterns from `messi_portfolio_final/src/lib/motion.ts` (shared Lenis registry, fine-pointer parallax, safe ScrollTrigger refresh) are noted as reference concepts, while the canonical Messi Legacy V2 architecture in `messi-main` is preserved and upgraded into the full 3D universe.
- Extra images in `messi_portfolio_final/public/media/` (`stadium-*.webp`, `arg-11..13`, `bar-13..18`, `mia-09,10,13`) are **not** copied blindly because they lack verified entries in `credits.tsv` / `research/baseline`. They remain safely preserved in their original folder.

---

## 4. Protection Measures Taken

- `main` branch left completely intact at commit `c8f87cb`.
- Created feature branch: `feature/messi-immersive-3d-experience`.
- Confirmed `.env.local` and `reports/` are strictly gitignored via `git check-ignore -v .env.local` (`.gitignore:11:.env.*`).
- Never printed or committed secret values.
- Created a recoverable checkpoint commit on `feature/messi-immersive-3d-experience` preserving the entire existing Messi Legacy V2 state before beginning 3D transformation.

---

## 5. Active Workspace Clarification

- Authoritative project root to modify: `C:\Users\mhd siyad\Downloads\messi-main\messi-main` (contains `package.json`, `vite.config.ts`, `tsconfig.json`, `src/`, `public/`, `scripts/`, `research/`).
- Do not modify `src/` inside any of the other `messi_portfolio_*` copies or unzip any archive.
