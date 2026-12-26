# Content & Fact Verification Report — Messi Legacy V3

**Verified Date:** 2026-12-27  
**Sources Prioritized:** FIFA, CONMEBOL, UEFA, FC Barcelona, PSG, Inter Miami CF, MLS, AP News, Reuters, Wikipedia career tables.

---

## 1. Key Discrepancies Reconciled & Updated

### A. Argentina National Team — `208 caps / 126 goals` vs Reuters Aug 2026 `207 / 125`
- **Previous state:** Site stated `208 caps, 126 goals` with no explanation of why Reuters reported `207 / 125`.
- **Reconciliation (verified via AP News & international match reports):**
  - On **31 August 2026**, following the 2026 FIFA World Cup final, Reuters reported Lionel Messi's international retirement with **207 caps and 125 goals**.
  - On **6 October 2026**, Messi played his official farewell friendly against **Benin** in Buenos Aires (Estadio Monumental, 3–0 victory), scoring a 71st-minute penalty and providing 2 assists.
  - Final reconciled record: **208 appearances, 126 goals** (2005–2026).
- **Updated in:** `research/baseline.json`, `src/data/chapters.ts`, `src/pages/CreditsPage.tsx`.

### B. FC Barcelona — `35 official trophies` vs `34 strict matchday-squad`
- **Previous state:** Site listed `34 trophies` and `7 Supercopa de España` without noting FC Barcelona's official tally.
- **Reconciliation (verified via FC Barcelona official records):**
  - **Official club count: 35 trophies** — 10 La Liga, **8 Supercopa de España** (2005, 2006, 2009, 2010, 2011, 2013, 2016, 2018), 7 Copa del Rey, 4 UEFA Champions League, 3 UEFA Super Cup, 3 FIFA Club World Cup.
  - **Strict matchday-squad count: 34 trophies** — excludes the 2005 Supercopa de España (Messi was registered with the squad but omitted from the matchday sheet in both legs).
- **Updated in:** `research/baseline.json`, `src/data/chapters.ts`, `src/universe/worldConfig.ts` (LED banner), `src/universe/exhibitionData.ts`, `src/pages/CreditsPage.tsx`.

### C. Inter Miami CF — `3× MLS MVP (2024–2026)` & Competition Breakdown
- **Previous state:** Site listed only **2 MLS MVP awards (2024, 2025)** and generic Inter Miami totals.
- **Reconciliation (verified via MLSsoccer.com & Inter Miami CF):**
  - **All-competition record through Dec 2026:** **126 appearances, 107 goals** (MLS Regular Season 84/76, Playoffs 11/7, Leagues Cup 13/14, Concacaf Champions Cup 12/8, Club World Cup 4/1, Campeones Cup 1/1, U.S. Open Cup 1/0 = 126 apps / 107 goals).
  - **2026 Landon Donovan MLS MVP:** Messi won his **third consecutive** MLS MVP award (2024, 2025, 2026) — the first player in MLS history to win three consecutive or three total MVP honours.
  - **2026 MLS Golden Boot:** Back-to-back Golden Boots (2025: 29G/19A; 2026: 26G/17A in 31 regular-season matches).
  - **Club Trophies (4):** Leagues Cup 2023, Supporters' Shield 2024, MLS Cup 2025, Campeones Cup 2026.
- **Updated in:** `research/baseline.json`, `src/data/chapters.ts`, `src/universe/worldConfig.ts`, `src/universe/exhibitionData.ts`, `src/pages/CreditsPage.tsx`.

### D. Career Totals Reconciliation
- **Official Senior Goals:** `672 (Barcelona) + 32 (PSG) + 107 (Inter Miami) + 126 (Argentina) = 937 goals`.
- **Team Trophies (incl. U-20 WC & Olympic Gold):** `35 (Barcelona official) + 3 (PSG) + 4 (Inter Miami) + 6 (Argentina) = 48 official` (**47** excluding the 2005 Supercopa de España).
- **Major Individual Awards:** Ballon d'Or ×8, European Golden Shoe ×6, FIFA World Cup Golden Ball ×2, Landon Donovan MLS MVP ×3, MLS Golden Boot ×2.

### E. Paris Saint-Germain (Confirmed Unchanged)
- **75 appearances, 32 goals, 3 trophies** (2 Ligue 1: 2021–22 & 2022–23; 1 Trophée des Champions: 2022).

---

## 2. Optional Gemini Research Workflow Preservation

- `scripts/research-messi.ts` and `.github/workflows/data-refresh.yml` remain intact, CLI-only, strictly validated against `src/data/research.ts`, requiring human review before committing updates.
- Confirmed zero `VITE_GEMINI_API_KEY` or browser-exposed credentials anywhere in `src/` or `index.html`.
- Site functions 100% independently of any API key.
