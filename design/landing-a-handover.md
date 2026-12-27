# Handover: build landing direction A ("sleek, two-tone wall") into the Astro site

Written 2026-12-27 for whoever implements this. Read `CLAUDE.md` first for how the repo works; this file only covers what is new.

## What was decided

The owner is redesigning the whole site and started with the homepage. Four directions were mocked up; they picked **A** and said "I do like A, especially the 2 tone wall". They also corrected the first draft with "half of my content are guides": 21 of 52 posts carry the `Guide` tag, against 16 with verdict data. Guides must come first on the homepage and verdicts second.

This replaces the "bright and friendly" V3 direction described in `redesign.md` and in the Styling section of `CLAUDE.md`. Coral, teal and marigold are no longer the brand palette.

## Where the design lives

- `design/landing-a-mockup.html` is the mockup's source and is the reference for every size, colour and spacing value. Styles are inline on each element, so read it top to bottom.
- It is not a runnable page. It was written for a design canvas: `{{pos}}`, `{{left}}`, `{{clip}}` and `{{onPos}}` are template holes fed by the script at the bottom, and `@@name@@` tokens are placeholders (table below).
- The live mockup is at https://claude.ai/artifact/EuTti7TicicrTBeDzzxrYm (first artboard, "A. Sleek and stylish"). It is private to the owner, so you may not be able to open it.
- The mockup was never checked in a browser by its author. Treat it as intent, not pixel truth: build it, look at it at 375, 768 and 1360 px wide, and fix what looks wrong.

| Placeholder | Use in the build |
|---|---|
| `@@site@@` | Site root. Use root-relative links (`/verdicts`). |
| `@@render@@` | `src/images/3_concept1_header-topaz-enhance-4x.webp` |
| `@@reality@@` | `src/images/36_upload_IMG_20180730_204953_header.jpg` |
| `@@painting@@` | `src/data/blog/renovation/multi-tone-painting-works-for-greater-contrast/20180407_123111-1024x576.jpg` (only 1024 px wide; fine for a ~520 px slot) |
| `@@paint@@`, `@@varlux@@`, `@@fan@@`, `@@hood@@` | Each post's own cover (`data.image`), not a fixed file |

## Scope

In scope:

1. Tokens and fonts in `src/styles/global.css`.
2. `src/components/Navbar.astro` and `src/layouts/Footer.astro`.
3. `src/pages/index.astro`, rebuilt to the mockup.
4. A small `/guides` listing page, because the nav and the "All 21 guides" link need a real target. Copy the shape of `src/pages/verdicts.astro` (PostGrid of posts tagged `Guide`). `/tag/Guide` exists today, but `Guide` is in `STRUCTURAL_TAGS` and is hidden from the tag UI, so it is not a good hub. The owner has not confirmed this page; if they say no, link to `/tag/Guide` instead.

Out of scope until the owner asks: post pages, category pages, `/verdicts`, `/blog`, `/tag/*`, `/search`, `/about-us`, `PostCard`, `PostGrid`, `ReviewSummary`. They will inherit the new fonts and base colours and will look half-migrated. That is expected; do not restyle them in this pass.

## The idea to protect: the two-tone wall

The flat's walls are white above and grey below. The page borrows that.

- A hard-edged split, plaster above and grey below, with no blend: `linear-gradient(to bottom, #efeeea 0%, #efeeea 64%, #c9cbcb 64%, #c9cbcb 100%)` on the hero section. The line should cross the hero image roughly at mid-height.
- The grey then continues as a solid band through the guides section, and a dark walnut band follows. Read it as upper wall, lower wall, floor.
- The same order repeats lower down: latest posts on plaster, categories on grey, footer on walnut.
- Nothing else on the page should compete with it: no gradients, shadows, cards with borders, or extra accent colours.

## Tokens

Add these to `@theme` in `global.css` (names are suggestions):

| Name | Hex | Used for |
|---|---|---|
| plaster | `#efeeea` | Page ground, text on walnut |
| eclipse | `#c9cbcb` | Lower-wall bands |
| walnut | `#2b1e18` | All text on light grounds, dark bands, primary button |
| lamp | `#f2b544` | Slider line and handle, "worth it" dot, link hover on walnut. Never text on a light ground. |
| on-walnut-muted | `#d6cdc4` | Secondary text on walnut |
| rule-plaster | `#b9bbbb` | Hairlines on plaster |
| rule-eclipse | `#9a9c9c` | Hairlines on grey |
| rule-walnut | `#6b5a51` | Hairlines on walnut |
| link-hover | `#6f4508` | Link hover on plaster and grey |

Then remap the daisyUI `hometheme` so untouched pages inherit the new ground and ink: `base-100`/`base-200` to plaster (or a near tint), `base-300` to `#b9bbbb`, `base-content` and `neutral` to walnut, `neutral-content` to plaster. Leave `primary`, `secondary`, `success`, `error`, `wintext` and `failtext` alone for now: inner pages still use them for Win and Fail. `:focus-visible` currently outlines in `--color-primary` (coral); switch it to walnut on light grounds and lamp on walnut.

Radius is 4 px on images and 999 px on the two pill buttons. Nothing else is rounded.

## Type

> Superseded: the site now uses Figtree. The current type values are the `type-*` utilities in `global.css`.

One family, Archivo variable, using its width axis: expanded (125%) and light for display, normal width for text.

- `pnpm add @fontsource-variable/archivo`. Follow the existing `@font-face` pattern in `global.css`, but point at the file that carries both the weight and width axes (look in `node_modules/@fontsource-variable/archivo/files/`; expected `archivo-latin-wdth-normal.woff2`, verify) and declare `font-weight: 100 900; font-stretch: 62% 125%`.
- Set both `--font-heading` and `--font-body` to Archivo. Remove the Bricolage and Hanken `@font-face` blocks and packages once nothing references them (`global.css` is the only file that names them today).
- `global.css` has a base rule giving all `h1`–`h6` `line-height: 1.04; letter-spacing: -0.02em`. Keep or adjust it, but check it against the values below.
- Tailwind v4 has `font-stretch-expanded` (125%) and `font-stretch-[112%]`; weight 250 is `font-[250]`.

| Role | Stretch | Weight | Size | Line height | Tracking |
|---|---|---|---|---|---|
| Hero h1 | 125% | 250 | `clamp(2.4rem, 5.6vw, 5.25rem)` | 1 | -0.04em |
| Section h2 | 125% | 250 | `clamp(1.9rem, 3.6vw, 3.25rem)` | 1.02 | -0.035em |
| Rating numeral, step numeral | 125% | 200 | 56 px, 30 px | 1 | -0.04em |
| Feature post title | 112% | 400 | `clamp(1.5rem, 2.4vw, 2.1rem)` | 1.12 | -0.025em |
| Category name, sub-list heading | 112% | 500 | 21 px | | -0.01em |
| List and card titles | 100% | 500 | 18–21 px | 1.25–1.3 | |
| Body | 100% | 400 | 17 px | 1.55 | |
| Dates, counts, captions | 100% | 400 | 14–15 px | | tabular numerals |

No uppercase labels, no eyebrows, no monospace. The `eyebrow`, `marker` and `blueprint` utilities are not used on the new homepage or shell; leave them defined while inner pages still use them.

## Page structure

Container: `max-width: 1240px`, side padding `clamp(20px, 5vw, 64px)`. Sections are full-bleed bands (`<Layout fullBleed>`), 104 px top and bottom unless noted.

| # | Section | Ground | Contents |
|---|---|---|---|
| 1 | Header | plaster | Wordmark left, links centre, "Search 52 posts" outline pill right |
| 2 | Hero | plaster over grey, split at 64% | h1 and intro side by side, then the full-width slider |
| 3 | Guides (`id="guides"`) | grey | "The renovation, step by step": photo left, eight numbered steps right; then two lists, "Buying guides" and "Doing it yourself" |
| 4 | Verdicts | walnut | "Verdicts, with the price attached": three cards |
| 5 | Latest | plaster | "Still living in it": one feature post left, five rows right |
| 6 | Categories | grey | "Five rooms in the archive": five columns |
| 7 | Footer | walnut | Wordmark, one line, links |

Copy is in the mockup. All of it was written by the designer, not the owner, so keep it but expect edits.

### Header

Links in order: Guides, Verdicts, the five categories from `categories.ts`, About. "Guides" goes to `/guides`. The mockup has no mobile treatment beyond wrapping: keep the existing mobile dropdown pattern from `Navbar.astro`, restyled. Whether the header stays sticky is your call; if it does, give it a plaster ground so the hero line is not disturbed.

### Hero slider

The render sits underneath; the finished-room photo sits on top, clipped with `clip-path: inset(0 0 0 <pos>%)`, so the render shows left of the line and the photo right. Start at 50%.

- Use a real `<input type="range" min="0" max="100">` stretched over the image with `opacity: 0`, so dragging, touch and arrow keys all work. Give it an `aria-label`.
- The visible line and round handle are a separate, `pointer-events: none` element positioned at `left: <pos>%`. Show keyboard focus on the handle (the mockup uses `.s-range:focus-visible + .s-handle`).
- Drive both from one CSS custom property set by a small script. The site uses `<ClientRouter />`, so bind on `astro:page-load` the way `PostGrid.astro` does.
- Both images need the same box and `object-fit: cover` so they register. Box is `aspect-ratio: 16 / 8.5` with `min-height: 260px`.
- The photo is the LCP image: `loading="eager"` and `fetchpriority="high"`.

### Guides

The eight steps are a real sequence (the order the work happened in 2018), which is why they are numbered. They and the two short lists are curated, with short labels that differ from the post titles. Put them in a new data file (for example `src/data/guides.ts`) as `{ slug, label }`, resolve each slug against the collection at build time, and throw if one is missing so a renamed post fails the build. Take each step's date from `pubDate` (format `MMM YYYY`); build each URL with `getCategorySlug`.

Steps, in order:

1. `choosing-between-an-id-or-contractor` — Choosing between an ID and a contractor
2. `bto-key-collection-and-rectification-work` — Key collection and defect checks
3. `having-hdb-do-cement-screeding-for-our-bto-home` — Cement screeding
4. `how-to-choose-an-aircon-for-your-bto` — Choosing an aircon
5. `multi-tone-painting-works-for-greater-contrast` — Multi-tone painting
6. `choosing-vinyl-tile-laminate-or-cement-flooring-for-btos` — Vinyl, tile, laminate or cement flooring
7. `how-to-buy-lights-from-taobao` — Buying the lights from Taobao
8. `our-hdb-cabinet-design-kitchen-cabinets-wardrobe-storage-settee` — Kitchen cabinets, wardrobes and the settee

Buying guides: `how-to-buy-and-ship-from-taobao-to-singapore`, `should-you-buy-furniture-from-taobao-or-ikea`, `guide-on-buying-a-bed`, `how-to-choose-basins-and-taps-for-your-hdb-homes`, `getting-ceiling-fans-for-a-bto`.

Doing it yourself: `how-change-ceiling-led-light-bulb-recessed-downlight`, `clean-glass-toilet-shower-screen`, `diy-washing-machine-installation`, `hdb-wifi-setup-asus-router-deco-mesh`, `taobao-tips-faqs-shopping-shipping-taobao`.

Labels for the two short lists are in the mockup.

### Verdicts

Three cards: cover image (4:5), rating to one decimal with "/ 5", a marker and label, the cost if the post has one, the title, and the `verdict` text.

- The mockup shows `getting-nippon-paint-repaint-moldy-home`, `review-varlux-cheap-laundry-rack-system-dry-clothes-automatic-height-adjustment` and `taobao-ceiling-fan-review-noisy-sucks-but-pretty`. Curate these in the same data file: many older covers are memes or GIFs from elsewhere, and a rule-based pick will surface them. Two wins and one regret is the intended mix.
- Marker: a filled lamp-coloured dot for a win, a hollow plaster ring for a regret. The two differ in shape, not just colour; keep that.
- Labels are "Worth it" and "Regret". The rest of the site says Win, Lesson and Fail via `MOOD_META.cardLabel`. If you keep the new wording, add it to `post-semantics.ts` instead of hard-coding it in the page.
- Use the real post titles. The mockup shortened a few; that is not a requirement.

### Latest, categories, footer

- Latest: newest six posts. The first is the feature (cover at 16:10, date and category, title, `description`); the next five are rows of date, title, category.
- Categories: map `categories.ts`, with post counts. The mockup shortened the descriptions; the existing `description` strings are fine.
- Footer: wordmark at 40 px expanded light, one sentence, then All posts, Guides, Verdicts, About us, Search. Keep the existing copyright line and credit link from `Footer.astro`.

## Data notes

- All numbers in the copy are computed, never typed: post count, guide count (posts whose `tags` include `Guide`), verdict count (`isReviewPost`), and years since the first post. Today they are 52, 21, 16 and 8.
- `CleanAndSort()` rewrites each entry's `data.category` to the URL slug. The current `index.astro` relies on that; keep it in mind when building links and counting by category.
- Tags are case-sensitive. The tag is `Guide`.

## Accessibility floor

- Walnut on plaster and on grey passes easily. On walnut, use plaster for primary text and `#d6cdc4` for secondary; nothing dimmer.
- Lamp `#f2b544` fails as text on plaster and grey. It is for marks only, plus hover text on walnut.
- Links in running lists are not underlined in the mockup; they rely on position and weight. Underline the standalone "All 21 guides"-style links, as the mockup does.
- Pill buttons are at least 44 px tall.
- Nothing on the page animates by itself.

## Before you start

- The working branch is `codex/contrast-small-text`, and local `main` is behind `origin/main`. Fetch, then branch from `origin/main`.
- `design/` is listed in `.prettierignore` so `pnpm prettier` leaves the mockup alone.

## Done means

1. `pnpm astro check`, `pnpm exec eslint .` and `pnpm build` pass; `pnpm prettier` leaves no diff.
2. The homepage matches the mockup's structure at 1360 px, and holds up at 768 and 375 px: no horizontal scroll, grids collapse to one column, the nav is usable.
3. The slider works by mouse, touch and keyboard, and after a client-side navigation away and back.
4. `/guides` lists the 21 guide posts and is reachable from the header, the hero button and the guides section.
5. Search still works under `pnpm build && pnpm preview`.
6. The Styling section of `CLAUDE.md` describes the new palette, type and two-tone motif, and `redesign.md` is marked as superseded.

## Open questions for the owner

- Is a new `/guides` page wanted, or should those links go to `/tag/Guide`?
- "Worth it / Regret" on the homepage, or keep "Win / Fail" everywhere?
- Should the header stay sticky?
- The curated lists above are the designer's picks. Are they the right guides and verdicts to feature?
