# AGENTS.md

This file provides guidance to Codex (Codex.ai/code) when working with code in this repository.

## What this is

A static Astro site for **btonomics.com** (BTOnomics) — a Singapore HDB/BTO home-renovation blog. Content is MDX, search is build-time, output is fully static. Package manager is **pnpm**.

## Commands

```bash
pnpm dev          # dev server (note: Pagefind search index is NOT built in dev — see below)
pnpm build        # production build to dist/ (also generates the Pagefind index)
pnpm preview      # serve the built dist/ — use this to test search
pnpm prettier     # format the whole repo (prettier . --write)
pnpm astro check  # TypeScript / Astro type checking (no npm script alias)
pnpm exec eslint .   # lint (no npm script alias; rules in eslint.config.js)
```

There is no test suite.

## Architecture

### Content collection

The single `blog` collection (`src/content.config.ts`) loads `src/data/blog/**/[^_]*.mdx`. Each post is a **directory** `src/data/blog/<folder>/<slug>/index.mdx` with its images co-located in the same folder and imported relatively (e.g. `image: './photo.webp'`). Files/folders prefixed with `_` are ignored by the loader.

Frontmatter schema (Zod, in `content.config.ts`):

- Required: `title`, `pubDate` (date), `description` (non-empty string), `category`, `author`.
- Optional presentation fields: `image`, `coverImagePosition` (`top`, `center`, or `bottom`), `tags` (string[]), `slug`, `mood`, and `updated` (date).
- Optional review fields: `verdict`, `recommend` (`yes`, `no`, or `maybe`), `rating` (0–5), `cost`, `pros` (string[]), and `cons` (string[]).

Although `slug` is optional in the schema for migrated content compatibility, the post route uses it as `[id]`; new posts must set it to the post directory name. Current `mood` values are `positive`, `negative`, and `neutral`: they render as Worth it/Regret/Lesson everywhere (labels live in `MOOD_META`), and all three are available in mood filters.

### The category system (one axis)

There is **one** browse axis: the `category` string in each post's frontmatter — one of `"Renovation"`, `"Honest Reviews"`, `"Shopping"`, `"Maintenance"`, `"General"`. These mirror the on-disk folders (`renovation/`, `honestReviews/`, etc.). A post's **canonical URL is built from its category**: `getCategorySlug(entry.data.category)` resolves it to a slug, so posts live at `/renovation/<slug>`, `/honest-reviews/<slug>`, etc.

`src/data/categories.ts` is the single source of truth for those 5 categories — each entry has `slug`, display `name` (e.g. "Honest Reviews" shows as **Reviews**), SEO `metaTitle`, canonical `category` (the frontmatter value), a `description`, and a paint-chip `swatch` colour (rendered via `src/components/CategorySwatch.astro`; the old emoji icons + soft-tint tiles were dropped as too generic). It drives the header links, the homepage category columns, and `src/pages/[category]/index.astro` (which `getStaticPaths`-emits exactly these 5 slugs and filters by `getCategorySlug(data.category) === slug`). `getCategorySlug()` and `getCategoryBySlug()` live in `src/lib/utils.ts` / `categories.ts`.

> Historical note: there used to be a second, tag-driven set of "topical" categories (`painting-walls`, `flooring`, …). It was retired — the tag→category mappings were typo-ridden and left 30% of posts uncovered. See `redesign.md`.

**Tags** are a secondary facet. There are ~50 of them and most are used once, so the tag UI is curated _in code_, not by editing posts: `STRUCTURAL_TAGS` (in `utils.ts`) hides over-broad tags (BTO, Guide, …) and `getRelatedTags()` powers the "often appears with" row on `/tag/[tag]` (co-occurring tags only — no global tag cloud).

### Routes

- `/` (`pages/index.astro`) — hero with the render/photo `<CompareSlider>`, guides (eight numbered steps plus two short lists), three verdicts, latest 6 posts, category columns. The guides and verdicts are hand-picked in `src/data/homepage.ts`; `resolvePicks()` fails the build if a slug there no longer exists.
- `/guides` — every post tagged `Guide` (case-sensitive), in a sortable `<PostGrid>`.
- `/[category]/` — one of the 5 category listings; paint-chip identity header, count, breadcrumb, sortable post grid (`<PostGrid>`), "keep browsing" switcher.
- `/[category]/[id]` — a post; `id` is the post `slug`. Renders MDX `<Content />` inside `<Prose>` with a sticky `<TableOfContents>` (plus a collapsible mobile TOC) built from `render()` headings, a byline read-time estimate, and a "Keep reading" related-posts grid (`getRelatedPosts`).
- `/verdicts` — cross-category hub of every post carrying review data (`verdict`, `recommend`, `rating`, `cost`, `pros`, or `cons`); `<PostGrid>` with sort + All/Worth it/Lessons/Regrets filter, defaulting to highest-rated.
- `/tag/[tag]` — posts for a tag, with a "often appears with" related-tags row (`getRelatedTags`).
- `/blog`, `/about-us`, `/search`.

Post-sorting, tag, category, and related-post helpers live in `src/lib/utils.ts` (`CleanAndSort`, `FilterCleanSort`, `GetUniqueTags`, `getRelatedTags`, `getCategorySlug`, `getPostUrl`, `getRelatedPosts`). Counts quoted in copy (posts, guides, verdicts, years) come from `getSiteStats()` in `src/lib/site-stats.ts`; never type them. Mood and review presentation lives in `src/lib/post-semantics.ts` (`MOOD_META`, `MOOD_FILTERS`, `RECOMMENDATION_META`, `hasReviewData`, `isReviewPost`). `CleanAndSort()` mutates each loaded entry's `data.category` from its canonical display value to the URL slug before sorting newest-first; code consuming its result must account for that. `src/components/PostGrid.astro` is the client-enhanced grid (sort Newest/Oldest/Highest-rated + optional All/Worth it/Lessons/Regrets mood filter); it re-inits on `astro:page-load` and reads `data-date`/`-rating`/`-mood` off each `PostCard`. Cost is deliberately not a sort key — the field is free-text and non-comparable.

### Search (Pagefind)

Search uses **astro-pagefind**. The index is generated only during `pnpm build`, so search is empty in `pnpm dev` — verify it via `pnpm build && pnpm preview`. This is why `astro.config.mjs` sets `build.format: 'file'` (Pagefind requires it). `data-pagefind-body` (on `Prose.astro`) marks indexable content; `data-pagefind-ignore` excludes regions.

### Styling

**Tailwind CSS v4** via the Vite plugin — there is **no `tailwind.config.js`**. All config lives in `src/styles/global.css` using `@import 'tailwindcss'`, `@plugin`, and `@theme`. **daisyUI v5** provides components; the active theme is the custom `hometheme` defined inline in `global.css` (`Layout.astro` sets `data-theme="hometheme"`). The current direction is the **two-tone wall** (December 2026), taken from the flat's own white-over-grey walls. The brief is `design/landing-a-handover.md`; `redesign.md` describes the previous direction and is superseded.

**The motif.** A hard-edged split, plaster above and grey below, never blended (`two-tone-wall` utility on the homepage hero). Full-bleed bands then read as upper wall (`bg-plaster`), lower wall (`bg-eclipse`), floor (`on-walnut`). Nothing should compete with it: no gradients, shadows, bordered cards, or extra accent colours.

**Palette.** `plaster` `#efeeea` (ground), `eclipse` `#c9cbcb` (grey bands), `walnut` `#2b1e18` (text, dark bands, primary button), `lamp` `#f2b544` (marks, and link hover on walnut; never text on a light ground), plus `on-walnut-muted`, `rule-plaster` / `rule-eclipse` / `rule-walnut` for hairlines and `link-hover` for links on light grounds. `on-walnut` sets ground, text and focus-ring colour together. Radius is 4px on images and full on pill buttons; nothing else is rounded.

**Type.** One family, **Archivo** variable, self-hosted via `@fontsource-variable/archivo` using the file with both weight and width axes. Display text is expanded (125%) and light; body is normal width. Use the role utilities `type-hero`, `type-section`, `type-numeral`, `type-feature`, `type-subhead`. `shell` is the 1240px page column. No uppercase labels, eyebrows or monospace in new work.

**Migration state.** Only the homepage, header and footer are in the new design. Inner pages inherit its fonts and ground but still use the older pieces: coral/teal/marigold (`primary`/`secondary`/`accent`, with Worth it = teal and Regret = coral), `paper` and `ink` (now aliases of the plaster and walnut values), the `soft*` tints, and the `eyebrow`, `marker` and `blueprint` utilities. Keep those until the pages using them are restyled. `ledger` (`tabular-nums`) is still fine to use.

**Whitespace.** `astro.config.mjs` sets `compressHTML: true` on purpose. Astro 7's default (`'jsx'`) drops line breaks next to elements, so `<strong>{n}</strong>` followed by text on the next line would render with no space.

### Icons

**unplugin-icons** with `~icons/<set>/<name>` imports (e.g. `~icons/noto/hammer`), Astro compiler, backed by `@iconify/json`. Types registered in `tsconfig.json` (`unplugin-icons/types/astro`).

## Conventions

- Indentation is 4 spaces (see existing `.astro`/`.ts` files); Prettier + `prettier-plugin-astro` + `prettier-plugin-tailwindcss` enforce formatting and class ordering.
- New posts: create `src/data/blog/<folder>/<slug>/index.mdx`, co-locate images in that folder, set `slug` in frontmatter to match the folder name (URLs depend on it), and set `category` to one of the five canonical values in `categories.ts`. Tags are independent, case-sensitive secondary facets that generate `/tag/<tag>` pages; reuse an existing tag spelling where possible.

## Historical note

`scripts/migrate-blog.ts` is a one-off migration that converted flat `[pid]_[slug].mdx` files (with a shared `images/` dir) into the current per-post `<slug>/index.mdx` directories with co-located images. It is not part of the build — kept for reference only.
