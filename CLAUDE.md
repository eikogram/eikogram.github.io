# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

The public eikogram site — `eikogram.org` via GitHub Pages (CNAME in `public/CNAME`, apex redirects to `www.eikogram.org`). Astro 7 + Vue islands + Tailwind CSS v4; requires Node >= 22.12.

## Workflow

- The **default branch is `feat/site`** (not `main`). All work goes: branch → PR → CI (`lint`, `check`, `test`, `build`) must **pass** → rebase-merge into `feat/site`. **The Pages deploy fires from `main`** (deploy.yml triggers on `main` pushes and `workflow_dispatch`): after merging to `feat/site`, merge `feat/site` into `main` to publish. The `github-pages` environment's deployment branch policy allows `feat/site` and `main`.
- Other sessions may work on this repo in parallel: `git fetch origin feat/site` and re-check state before branching or editing.
- Never stage with `git add -A`; name every file.

## Commands

```sh
npm install
npm run dev      # dev server
npm run lint     # eslint
npm run check    # astro check (types)
npm test         # vitest (projects.spec, site-sanity.spec, emit-newsml.spec)
npm run build    # astro build && node scripts/emit-newsml.mjs
```

`npm run build` appends `dist/news-data/` (the NewsML-G2 feed) to the built site. `dist/` and `.astro/` are generated — never commit them.

## Architecture

- `src/data/projects.ts` is the **project register** — the single source of truth for the project grid, the role filter, and the About page's syntax matrix. Each entry declares `role`, `syntaxes[]` (from the `Format` union), `packaging` (pure/hybrid/native), and `status`. Every entry must be a real repo; RubyGems links only exist for published gems. The sanity tests enforce vocabulary closure and core-syntax coverage — extend them when extending the register.
- **Blog posts** are markdown in `src/pages/blog/` named `<date>-<slug>.md`, with `layout: ../../components/BlogPostLayout.astro` and frontmatter `title` / `date` / `description` / `authors: []`. The index lists them via `import.meta.glob('./*.md')` — there are no content collections. The feed is linked only via the RSS-style icon next to the index heading — **never mention the feed or site machinery in published prose**.
- **Published prose follows the house writing style** (`~/src/oimlsmart/branding/WRITING-STYLE.md`): complete declarative sentences, problem before solution, parallel enumerations, explicit boundaries, grounded claims, first-use term expansion, third person. Introductions develop their subject (the launch post is ~2100 words); they never announce infrastructure.
- Pages: `index.astro` (hero, model flow, thesis, featured grid, quickstart), `projects/index.astro`, `about.astro` (purpose as model/runtimes/syntaxes, register-driven syntax × capability matrix, visible h-card identity block), `blog/`. `BaseLayout.astro` emits the organization JSON-LD. Global heading scale, brand tokens and dark mode live in `src/styles/brand.css`; component styles are scoped and override the globals.
- Nav and footer link only real pages (Projects, About, Blog) — homepage section anchors are not global nav items.
- `scripts/emit-newsml.mjs` + `spoke.yaml` (`contentDir: src/pages/blog`, `outDir: dist/news-data`) constitute the Ribose news-network spoke; `test/emit-newsml.spec.ts` asserts validity, byte-determinism, and one newsItem per post.
