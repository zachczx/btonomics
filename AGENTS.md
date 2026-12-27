# AGENTS.md

Guidance for coding agents working in this repository. `CLAUDE.md` only imports this file, so edit this one.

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

`src/data/categories.ts` is the single source of truth for those 5 categories — each entry has `slug`, display `name` (e.g. "Honest Reviews" shows as **Reviews**), SEO `metaTitle`, canonical `category` (the frontmatter value), and a `description`. It drives the header links, `src/components/CategoryColumns.astro`, the topic filter on `/blog`, and `src/pages/[category]/index.astro` (which `getStaticPaths`-emits exactly these 5 slugs and filters by `getCategorySlug(data.category) === slug`). `getCategorySlug()` and `getCategoryBySlug()` live in `src/lib/utils.ts` / `categories.ts`.

> Historical note: there used to be a second, tag-driven set of "topical" categories (`painting-walls`, `flooring`, …). It was retired — the tag→category mappings were typo-ridden and left 30% of posts uncovered. See `redesign.md`.

**Tags** are a secondary facet. There are ~50 of them and most are used once, so the tag UI is curated _in code_, not by editing posts: `STRUCTURAL_TAGS` (in `utils.ts`) hides over-broad tags (BTO, Guide, …) and `getRelatedTags()` powers the "often appears with" row on `/tag/[tag]` (co-occurring tags only — no global tag cloud).

### Routes

- `/` (`pages/index.astro`) — hero with the render/photo `<CompareSlider>`, a row of live counts (`<FigureRow>`, which belongs in the guides band because the hero's wall line is tuned to the hero's height), guides (eight numbered steps plus two short lists), three verdicts, latest 6 posts, category columns. The guides and verdicts are hand-picked in `src/data/homepage.ts`; `resolvePicks()` fails the build if a slug there no longer exists. Each step also carries its own photo and caption there, because several of those posts have memes for covers.
- `/guides` — the main way into the site: the numbered renovation steps, then every post tagged `Guide` (case-sensitive) in a sortable `<PostGrid>`.
- `/[category]/` — one of the 5 category listings: page header, sortable `<PostGrid>`, then the other categories.
- `/[category]/[id]` — a post; `id` is the post `slug`. Renders MDX `<Content />` inside `<Prose>` with a sticky `<TableOfContents>` (plus a collapsible mobile TOC) built from `render()` headings, a byline read-time estimate, and a related-posts grid (`getRelatedPosts`). The eight renovation-step posts also link to a `<StepNav>` above that grid: where the post falls in the eight, and the steps either side.
- `/verdicts` — cross-category hub of every post carrying review data (`verdict`, `recommend`, `rating`, `cost`, `pros`, or `cons`); `<PostGrid>` with sort + All/Worth it/Lessons/Regrets filter, defaulting to highest-rated, shown as verdict cards.
- `/tag/[tag]` — posts for a tag, with a "often appears with" related-tags row (`getRelatedTags`).
- `/blog` — every post as one dated timeline, grouped by year, with a topic filter and an order toggle. Each row carries the post's diary number and an id (`/blog#no-14`), which the number in a post's header links to.
- `/about-us` — who we are, then six of our own snapshots (`<StaggeredPhotos>`), hand-picked in `src/data/snapshots.ts` and linked to their posts.
- `/search`.

Post-sorting, tag, category, and related-post helpers live in `src/lib/utils.ts` (`CleanAndSort`, `FilterCleanSort`, `GetUniqueTags`, `getRelatedTags`, `getCategorySlug`, `getPostUrl`, `getRelatedPosts`, `getPostNumbers`). Diary numbers from `getPostNumbers` are derived from dates and can shift, so never put them in URLs or copy. Counts quoted in copy (posts, guides, verdicts, years) come from `getSiteStats()` in `src/lib/site-stats.ts`; never type them. Mood and review presentation lives in `src/lib/post-semantics.ts` (`MOOD_META`, `MOOD_FILTERS`, `RECOMMENDATION_META`, `hasReviewData`, `isReviewPost`). `CleanAndSort()` mutates each loaded entry's `data.category` from its canonical display value to the URL slug before sorting newest-first; code consuming its result must account for that. `src/components/PostGrid.astro` is the client-enhanced grid (sort Newest/Oldest/Highest-rated + optional All/Worth it/Lessons/Regrets mood filter); it re-inits on `astro:page-load` and reads `data-date`/`-rating`/`-mood` off each `PostCard`. Cost is deliberately not a sort key — the field is free-text and non-comparable.

### Search (Pagefind)

Search uses **astro-pagefind**. The index is generated only during `pnpm build`, so search is empty in `pnpm dev` — verify it via `pnpm build && pnpm preview`. This is why `astro.config.mjs` sets `build.format: 'file'` (Pagefind requires it). `data-pagefind-body` (on `Prose.astro`) marks indexable content; `data-pagefind-ignore` excludes regions.

### Styling

**Tailwind CSS v4** via the Vite plugin — there is **no `tailwind.config.js`**. All config lives in `src/styles/global.css` using `@import 'tailwindcss'`, `@plugin`, and `@theme`. **daisyUI v5** provides components; the active theme is the custom `hometheme` defined inline in `global.css` (`Layout.astro` sets `data-theme="hometheme"`). The current direction is the **two-tone wall** (December 2026), taken from the flat's own white-over-grey walls. The brief is `design/landing-a-handover.md`; `redesign.md` describes the previous direction and is superseded.

**The motif.** A hard-edged split, plaster above and grey below, never blended. Pages are stacked full-bleed bands that read as upper wall, lower wall, floor: a `<PageHeader>` on plaster, content on grey, the walnut footer. Nothing should compete with it: no gradients, shadows, bordered cards, or extra accent colours.

**Bands and colour.** Put `on-plaster`, `on-eclipse` or `on-walnut` on a section and a `shell` (the page column) inside it. The shell is 1240px wide, widening from a 1590px window to 1560px at 2000px; display type grows with it, but body text and the 44rem prose measure do not. Many photos are only 1024px wide, so check their sharpness before making anything larger. Each band sets its ground, its text and the colours that depend on them, so components use `border-rule`, `text-muted`, `hover:text-link-hover` and never need to know where they sit. Raw colours: `plaster` `#efeeea`, `eclipse` `#c9cbcb`, `walnut` `#2b1e18`, `lamp` `#f2b544` (marks, and hover text on walnut; never text on a light ground). Images have a 4px radius and `pill` buttons are fully round; nothing else is rounded. Standalone links use `link-line`.

**Type.** One family, **Figtree** variable (weights 300 to 900, no width axis), self-hosted via `@fontsource-variable/figtree`. Display text is large and light; weight goes up as size comes down. Use the role utilities: `type-hero`, `type-page`, `type-article` (post titles), `type-section`, `type-feature`, `type-subhead`, `type-numeral`. No uppercase labels, eyebrows or monospace. Headings that name a section skip the article: "Guides", not "The guides".

**Shared pieces.** `PostGrid` lists posts as `PostCard`, or as `VerdictCard` (rating first) with `card="verdict"`; `PostRow` is the text-only row, which becomes a timeline row when given a `number`; `MoodMark` draws the verdict marker, whose three shapes differ as well as their colours; `ReviewSummary` is the walnut verdict panel in a review; `RenovationSteps` is the numbered list with one photo that follows the step pointed at, focused or (below `lg`) scrolled past; `CategoryColumns` gives each topic an everyday photo; `StaggeredPhotos` hangs six uncropped snapshots at different heights; `Prose` styles MDX. Dates are absolute because the site is static. daisyUI is only used for the mobile menu's dropdown.

**Photos.** This is a diary of an ordinary flat, not a showroom. Use the owner's own everyday and mid-renovation photos, with plain dated captions; no stock images, glamour shots of the finished rooms or full-bleed photo heroes.

**Fixtures.** `src/components/fixtures/` holds 3D renders of real things in the flat, hung where they would be in a room. The walnut ceiling fan (`CeilingFan`, a looping video) is the site's signature: it hangs in the header of the main pages (`fan` on `PageHeader`: Guides, Verdicts, every post, About), in the right column on desktop and on top on phones, and on the 404. The living room track lights (`TrackLights`) top homepage bands: white on a dark band, black on a light one. Leave the fan off posts, categories and tags, and don't add other objects. They are modelled from the owner's photos in `design/fixtures/`, which says how to render them again; the site ships only the images and video. No clipart, and never a background pattern.

**Whitespace.** `astro.config.mjs` sets `compressHTML: true` on purpose. Astro 7's default (`'jsx'`) drops line breaks next to elements, so `<strong>{n}</strong>` followed by text on the next line would render with no space.

### Icons

**unplugin-icons** with `~icons/<set>/<name>` imports (e.g. `~icons/noto/hammer`), Astro compiler, backed by `@iconify/json`. Types registered in `tsconfig.json` (`unplugin-icons/types/astro`).

## Conventions

- Indentation is 4 spaces (see existing `.astro`/`.ts` files); Prettier + `prettier-plugin-astro` + `prettier-plugin-tailwindcss` enforce formatting and class ordering.
- New posts: create `src/data/blog/<folder>/<slug>/index.mdx`, co-locate images in that folder, set `slug` in frontmatter to match the folder name (URLs depend on it), and set `category` to one of the five canonical values in `categories.ts`. Tags are independent, case-sensitive secondary facets that generate `/tag/<tag>` pages; reuse an existing tag spelling where possible.

## Commits and pull requests

The same conventions as Cubby and zixianchen.com. `.github/workflows/pr-text.yml` checks the ones marked (CI).

- Never commit to `main`. Branch from the latest `main` as `<type>/<short-name>`, such as `feat/guides-page`, and open a pull request. Merging deploys to production, so merge only when the owner asks.
- Commit subjects and pull request titles are `<type>: <imperative summary>`, with no scope (CI). Types: `feat`, `fix`, `refactor`, `chore`, `docs`, `test`, `perf`, `style`, `build`, `ci`, `revert`. `style` is for formatting only; a visual change is `feat` or `fix`. A new post is `feat`.
- Keep commit subjects to 72 characters and pull request titles to 65, which leaves room for the ` (#123)` a squash merge adds, so GitHub never cuts them off (CI). Detail goes in the body, not the subject.
- Give any non-trivial commit a body: a short paragraph on why if it helps, then `- ` bullets with no blank lines between them, each saying what changed and why it matters. For a fix, name the failure first.
- Build the pull request description from those commit bodies, then add the checks that were run, known risks, and screenshots for visual changes. It can't be empty (CI).
- No agent attribution in commits, titles, descriptions or squash messages: no session links, agent co-author trailers or "generated with" lines (CI). `.claude/settings.json` turns off Claude Code's own.

## Historical note

`scripts/migrate-blog.ts` is a one-off migration that converted flat `[pid]_[slug].mdx` files (with a shared `images/` dir) into the current per-post `<slug>/index.mdx` directories with co-located images. It is not part of the build — kept for reference only.
