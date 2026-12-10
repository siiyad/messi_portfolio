# Studioform — Messi Portfolio

A Vite + React 19 + Tailwind v4 single-page site: an interactive Messi hero
(cursor spotlight reveal), rope/marquee carousels, stats, a working video
player and a per-club archive.

## Routes

| Path | Chapter |
| --- | --- |
| `/` | Argentina (default landing page) |
| `/argentina` | Argentina National Team |
| `/barcelona` | FC Barcelona |
| `/psg` | Paris Saint-Germain |
| `/inter-miami` | Inter Miami CF |

Each chapter is a code-split route that renders the shared `ClubPageBase`
layout with its own identity, hero portrait, achievements, statistics, career
timeline, gallery, video archive, social links and footer.

## Requirements

- Node.js **20+** (Vite 8 / rolldown need a modern runtime)
- npm

## Run locally

```bash
npm install
npm run dev      # http://localhost:3000
```

## Build

```bash
npm run build    # static output in dist/
npm run preview  # serve dist/ locally
npm run lint     # tsc --noEmit
```

## Deploying

Configuration is committed for every common host, so no dashboard overrides
are needed beyond connecting the repo:

| Host | Config | Notes |
| --- | --- | --- |
| Vercel | `vercel.json` | Framework `vite`, `npm ci && npm run build`, output `dist` |
| Netlify | `netlify.toml` | Same build, SPA redirect included |
| GitHub Pages | `.github/workflows/deploy.yml` | Builds on every push to `main`, base path `/messi_portfolio/` |

For GitHub Pages, set **Settings → Pages → Source** to **GitHub Actions** once.

Assets resolve through `import.meta.env.BASE_URL` (`src/lib/assets.ts`).
`vite.config.ts` reads the optional `BASE_PATH` environment variable and
applies it to both the public asset base and the lazy-loaded chunk paths
(`absoluteAssetsPlugin`), so the same source builds for a domain root
(Vercel / Netlify) and for the `/messi_portfolio/` sub-path (GitHub Pages).

## Notes

- `node_modules/`, `dist/` and `.env*` files are **not** tracked; they are
  installed/rebuilt on the host. Committing Windows `node_modules` is what
  breaks Linux CI builds.
- No API keys are required at runtime — the site is fully static. Any future
  secrets belong in the host's environment-variable settings, never in git.
- All photography and footage is **self-hosted** in `public/media/`. Nothing
  is hotlinked from a third-party CDN, and every file has a recorded source
  and licence in `public/CREDITS.md` / `public/credits.tsv`.
- The clips are silent: the source footage's audio was removed during
  re-encoding because it is not licensed for reuse. The player detects this
  and hides the mute control rather than showing a button that does nothing.

