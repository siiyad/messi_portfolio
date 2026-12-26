# Media & Asset Audit Report — Messi Legacy 3D Universe

**Audit Date:** 2026-12-27  
**Audited Project:** `C:\Users\mhd siyad\Downloads\messi-main\messi-main`  
**Verification Gate:** `npm run verify:media` (SHA-256 prefix, byte size, WebP intrinsic dimensions, `ffprobe` video audit agreement).

---

## 1. Summary

| Asset Type | Count | Total Size | Exact SHA-256 Duplicates | Perceptual Near-Duplicates | Wrong-Club Fixes |
| --- | ---: | ---: | ---: | ---: | ---: |
| Verified Photographs (`public/media/*.webp`) | 33 | 6.12 MB | **0** | 1 pair inspected (`dHash=9`: `psg-01` vs `psg-04`, distinct shots) | 0 active mismatches |
| Video Posters (`public/media/poster-*.webp`) | 6 | 0.25 MB | **0** | — | — |
| Silent Archive Videos (`public/media/*.mp4`) | 6 | 20.38 MB | **0** | — | **1 critical fix** (`vid2.mp4` moved Barcelona → Argentina) |

### Distribution by Chapter (Post-Audit)

| Chapter | Verified Photographs | Verified Silent Videos | Notes |
| --- | ---: | ---: | --- |
| Argentina | 11 | **4** | Includes `arg-2026-highlights` (`video-barcelona-highlights.mp4` reassigned after visual frame inspection) |
| Barcelona | 10 | **2** | `bar-chelsea` (CC BY 3.0) + `bar-era` animated tribute (CC BY 3.0) |
| PSG | 4 | **0** | Photographic only — zero verified PSG video footage exists in archive; no still disguised as video |
| Inter Miami | 8 | **0** | Photographic only — 2025 Bryan Berlin CC BY-SA 4.0 set; no fake video |

---

## 2. Critical Wrong-Club Catch Fixed During Visual Frame Inspection

- **File:** `public/media/video-barcelona-highlights.mp4` (legacy archive file `vid2.mp4`, SHA-256 `1763487226a7`)
- **Previous classification:** `bar-highlights` under **FC Barcelona**
- **Actual frame evidence** (`reports/video-frames/video-barcelona-highlights-{1,2,3}.jpg`):
  - Frame 2 clearly shows **Lautaro Martínez (#22)** in Argentina's **dark navy Adidas away kit** with the AFA crest and World Cup champions badge.
  - Frame 3 shows **Julián Álvarez (#9)** and training bibs printed **"FIFA WORLD CUP 2026"**.
- **Action taken:**
  - Re-classified in `src/data/media/videos.ts` to `id: 'arg-2026-highlights'`, `chapter: 'argentina'`, title **"Argentina, 2026 Away Kit"**, accurately describing the footage.
  - Legacy filename on disk preserved untouched so `research/video-audit.json` and historical SHA-256 audit continuity remain unbroken.
  - Updated `src/data/chapters.ts` (`barcelona.feature`) to use `bar-chelsea` (genuine Camp Nou 2012 UEFA Champions League semi-final footage, CC BY 3.0, Marc Cluet).

---

## 3. Exact & Perceptual Duplicate Audit

Automated Python script verified all 39 `.webp` files in `public/media/`:
- **Exact SHA-256 duplicates:** `0`
- **Perceptual dHash check (threshold `<= 10`):** `1` pair flagged:
  - `public/media/psg-01.webp` ↔ `public/media/psg-04.webp` (`dist=9`)
  - Visually confirmed as **two distinct Wikimedia Commons photographs** by `Bigmatbasket` (CC BY-SA 4.0): `psg-01` is a cropped arms-folded studio/pitch portrait; `psg-04` is match action vs Marseille (24 Oct 2021). Both share dark-blue kit tones and portrait framing, explaining the proximity.

---

## 4. Visual Jersey & Club Assignment Audit

- **Argentina (11 photos):** Albiceleste sky-blue/white shirts (`arg-hero`, `arg-01`, `arg-02`, `arg-03`, `arg-08`, `arg-09`, `arg-10`); formal gala Ballon d'Or portraits (`arg-05`, `arg-06`, clearly captioned as individual awards); supporter farewell graphics (`arg-04`, `arg-07`, clearly labelled as graphics).
- **Barcelona (10 photos):** Blaugrana kit (`barcelona-hero`, `bar-01` holding up #10 shirt at Camp Nou) and 8 distinct Camp Nou match photos wearing the Senyera yellow/red striped kit (`bar-05..12`, Ank Kumar, CC BY-SA 4.0).
- **PSG (4 photos):** All 4 show authentic Paris Saint-Germain kit (`psg-01` portrait, `psg-02` full kit #30, `psg-03` Mbappé/Messi/Neymar trio, `psg-04` vs Marseille 24 Oct 2021). Zero Barcelona 6–1 PSG photos (quarantined in `research/quarantine.md`).
- **Inter Miami (8 photos):** All 8 show authentic Inter Miami 2025 pink home / white away / warm-up kit (New England v Inter Miami, 9 July 2025, Bryan Berlin, CC BY-SA 4.0).

---

## 5. 3D Model & Media Honesty Notice

To uphold strict authenticity:
- **No fabricated 3D Messi avatar:** The stadium displays Messi's authentic verified hero club photograph inside an architectural monolith.
- **No unverified 3D jersey mesh claims:** The Kit Vault presents rotating double-sided photographic exhibition vitrines backed by verified club images.
- **Procedural Trophy Sculptures:** The Trophy Rotunda uses carefully modelled stylized metallic sculptures clearly disclosed as conceptual procedural representations (not official FIFA/UEFA/CONMEBOL CAD scans).
- **Quarantined Assets:** Wrong-club and uncredited files remain documented and excluded via `research/quarantine.md`.
- **Extra files in `messi_portfolio_final`:** Un-manifested files (`stadium-*.webp`, `arg-11..13`, `bar-13..18`, `mia-09,10,13`) were NOT imported blindly because they lack verified licence/credits records.
