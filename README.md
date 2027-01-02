# eikogram.github.io

Public site for **eikogram** — the internal vector image model: one model per
format, transformers strictly between models. SVG is one serialization among
several.

Built with [Astro](https://astro.build), Vue islands, and Tailwind CSS v4.
Served from `www.eikogram.org` via GitHub Pages (see `public/CNAME`).

## Develop

```sh
npm install
npm run dev
```

## Verify

```sh
npm run lint     # eslint
npm run check    # astro check (types)
npm test         # vitest — register sanity (links, roles, MECE)
npm run build    # production build into dist/
```

## Nightly benchmarks

With Node.js 22 and the GitHub CLI signed in (`gh auth login`), run
`npm run bench:collect` to refresh `src/data/benchmarks/` from the latest
completed nightly artifacts on each project's main branch. The command
uses the run's UTC date and commit. It skips missing artifacts and reports
download or validation failures. The nightly workflow uses the same command
and opens a pull request against `feat/site` when the data changes.

## Structure

- `src/data/projects.ts` — the project register (single source of truth for
  the grid and the filter island). Every entry is a real repo; RubyGems links
  exist only for published gems.
- `src/components/ModelFlow.astro` — the signature element: VIM at the hub,
  format models as peers, transformers between models, rasterization to the
  pixel surface.
- `src/components/Quickstart.astro` — verified snippets; do not add one that
  does not appear in the gem's own README.
