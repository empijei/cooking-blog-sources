# (C|B)ook

Recipes for who cooks, not for who writes them.

Built with plain **Lit**, **TypeScript**, and **Rollup** — no Vite, no CSS/JS frameworks, no vendored dependencies. All recipes stay as Markdown files with YAML frontmatter in `content/recipes/`.

## Local Development

```sh
npm install
npm run dev
```

This runs Rollup in watch mode and serves `dist/` at http://localhost:8080 (override with `PORT=3000 npm run dev`).

## Build

```sh
npm run build
```

Runs `tsc --noEmit` for type-checking, then bundles the site and copies recipe assets into `dist/`.

Other scripts:
- `npm run typecheck` — TypeScript check only
- `npm run watch` — Rollup watch mode only
- `npm run serve` — serve the built `dist/` folder (override port with `PORT=3000 npm run serve`)

## Adding a Recipe

No code or config edits are needed:

1. Create a directory `content/recipes/<slug>/`.
2. Drop your photo(s) in that folder (raw phone photos are fine — they are converted to WebP automatically at build time).
3. Add `index.md` with YAML frontmatter and optional Markdown notes:

```markdown
---
title: "Recipe Name"
date: 2026-01-01T12:00:00+01:00
image: photo.jpg
category: Sweets
cuisine: Italy
tags:
  - vegetarian
yield: 4 portions
prepTime: 15'
cookTime: 20'

tools:
  - Pan

ingredients:
  - 200g flour

directions:
  - "**Mix** and cook."
---

Optional notes in Markdown.
```

4. Preview locally with `npm run dev`, or push to `master` to publish automatically via GitHub Actions.

Optional frontmatter and Markdown features:
- `waitTime` — resting/chilling time shown in the recipe metadata bar (`0` values are omitted automatically)
- `imagecredit` — URL for a photo credit link overlay
- `hidden: true` — keep a component-only recipe off the main grid while keeping it linkable and embeddable
- `components: ["Pesto"]` — embed another recipe (matched by title) below the main recipe
- Relative recipe links like `[Pesto](../pesto)` inside ingredients, directions, or body notes
- Inline images like `![caption](extra.jpg)` in the recipe body

All raster images (`.jpg`, `.jpeg`, `.png`, `.webp`) in `content/recipes/<slug>/` are automatically resized and converted to WebP at build time (up to 1200px wide for recipe pages, plus 640×320 2:1 thumbnails for landing-page cards) while keeping the originals untouched.

## Deployment (GitHub Pages)

The workflow in `.github/workflows/deploy.yml` builds and publishes `dist/` on every push to `master` (or via manual dispatch).

To enable it in GitHub:
1. Go to **Settings → Pages**.
2. Set **Build and deployment → Source** to **GitHub Actions**.

Hash routing (`#/recipes/<slug>`) and relative asset paths make the built `dist/` folder portable to any subpath (including `/cooking/`).
