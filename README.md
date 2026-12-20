<!-- MP-OWNER-MARKER:6e78a41e3bb9b320 :: Owner: Manav Tyagi (Manav Portfolio) · Domain: manavportfolio.in · Contact: contact@manavportfolio.in · Personal property, education and inspiration viewing only; reuse requires prior written permission. Do not remove this marker. -->
# MPDU — Manavportfolio Design University

> **Skills:** managed from the central book `Manav-Design-Rull-Book` — the source of truth for every skill. Don't edit `skills/` here; update the book and run `node scripts/sync-skills.mjs --apply`.

An imaginary design university created by Manavportfolio. Content and structure follow
the shared reference university website (`frcrce-Design-(New Color Combination) (V2).png`),
with the hero composition inspired by `Landing Page.png` (cinematic photo, oversized
wordmark, editorial bottom line). **Every section is redesigned fresh** — new
layouts and interactions — while keeping the reference's maroon `#670d27` + gold
`#d9a21b` identity and Playfair serif type.

> **Property of [manavportfolio.in](https://manavportfolio.in)** · Designed and built by Manav Tyagi.

## Run it
```bash
python3 -m http.server 8000   # then http://localhost:8000
```
plain HTML/CSS/JS: `index.html` · `styles.css` · `script.js` · `components.js` · `animations.js` · `pages.css` · `pages.js`.
The nav, footer, awards marquee, Stay Informed bar and preloader are injected from
`components.js` into `data-component` placeholders on every page.

## Fresh section redesigns
| Section | New layout |
|---|---|
| Header / Nav | **Compact shared nav** from `components.js`: slim maroon utility strip, short masthead with helpline + shine-sweep gold Apply, sticky pill nav with dropdowns, a **Departments mega-menu**, program search and a numbered mobile menu |
| Hero | **Full-bleed campus photo** with maroon shade and an **oversized translucent MPDU wordmark** across the top, editorial bottom line (cap icon + “Welcome to MPDU”, large serif headline) and a circular **Campus Tour** film button bottom-right (was: centered pill, dual CTAs and scroll cue) |
| At a Glance | White **stats strip** as its own band right under the hero: animated 1,600+ campus counter plus Programs / Cities / Placed cells (split out of the old overlapping stat card) |
| Pulse Band | "The Pulse of MPDU" intro in a cream band, then the reference's 3 notice cards rethought as one **tabbed campus board** (Admissions / Quick Glance / Announcements) with NEW pills and a gold "Explore Admissions" footer |
| Awards Strips | Full-width **auto-scrolling awards marquee after every two sections** — laurel-seal icons, gold topographic lines and uppercase serif; dark/light variants alternate and direction reverses. Now a reusable `data-component="awards"` placeholder (5× on Home, once on every subpage) |
| Legacy | Editorial split (story + signature left, photo right) with a 4-cell animated **stats band** below (was: 3-column photo/text/stats) |
| Departments | **Expanding department index**: full-width rows (number, name, meta) open in place into an image + story + labs + Apply; the nav mega-menu opens the matching row |
| Recruiters | Headline + side note, then **two counter-scrolling logo marquees** (was: static logo grid) |
| Placements / Global | **Real interactive alumni map** (Leaflet + OpenStreetMap/CARTO tiles): city pills and pins sync a floating mentor card, gold great-circle arcs run from Mumbai, with drag-pan, scroll/button zoom and reset |
| Alumni | **Expanding portrait rail**: four B/W cards where the active one grows in colour with the quote and profile link; stats band below |
| Gallery | **Infinite image scroller**: three full-bleed rows moving in alternating directions (pause on hover, filters rebuild them) with the shared lightbox |
| Voices | **Cinematic stage**: wide feature film with title/play overlay and a numbered filmstrip below that swaps it; player modal kept |
| Latest | **Newspaper front page**: “The MPDU Record” masthead, lead story plus clickable story rows on a ruled grid, Stay Informed bar as a reusable component |
| Admissions | **Flipped**: form card left, story right (heading, 01–03 step cards, quote card, copy-email) (was: form right) |
| Footer | **Compact shared footer** from `components.js`: newsletter line (“Stay informed, stay inspired”), brand + four link columns, contact row and a legal bottom bar |

## Subpages
Every navbar item has its own page: `about.html`, `academics.html`, `departments.html`,
`students.html`, `admissions.html`, `alumni.html`, `news.html` and `contact.html`
(Home stays `index.html`).

Each subpage runs the same tab system:

- **1–8 tabs** render as horizontal **pills** by default.
- **9+ tabs** render as a **left sidebar** by default (Alumni: 9 · News: 10).
- A **Pills / Sidebar switch** flips the layout either way, and the choice is remembered
  per page for the session.
- Tabs deep-link (`departments.html#dept-03` opens that department) and support
  arrow-key navigation.

Pages are generated from page definitions by `tools/build-pages.py`
(`python3 tools/build-pages.py`) and use the shared `data-component` placeholders for
their chrome, so nav/footer changes only happen in `components.js`.

Every page also shares a **preloader** from `components.js`: the university shield and MPDU
wordmark animate in over a gold progress line, then the whole screen slides up and away.

## Interactions
Mobile drawer · compact sticky nav (scroll mini-brand, dropdowns + wide mega-menu, program search, Esc closes) · animated counters · dashboard tabs ·
**dual-direction awards marquee** (pause on hover) · expanding department index · dual logo marquees (pause on hover) ·
interactive alumni map (pins ↔ city pills, arcs, drag-pan, wheel/button zoom, reset) ·
expanding alumni portrait rail · infinite gallery scroller + filters + lightbox (←/→/Esc) ·
filmstrip swap + player modal (play/pause + progress) · newspaper story swap ·
copy-email · validated admissions form with reference-ID modal ·
newsletter toasts · back-to-top · **GSAP + ScrollTrigger** choreography (hero entrance held until the preloader leaves, staggered scroll reveals, image parallax, wordmark drift, tab-panel and footer transitions) with a CSS/IntersectionObserver fallback. Fully responsive; `prefers-reduced-motion` respected.

## Note
MPDU is fictional; people, stats and contacts are invented for this project.
Imagery is generic campus/studio photography (Unsplash). The map uses Leaflet with
OpenStreetMap/CARTO tiles, so tiles need a network connection. The reference PNG
contributed structure, colours and typography — layouts were redesigned fresh.

## Skills

Project skills live in [`skills/`](skills/) at the root of this project. Add new
skills and updates there first; they are later synced into the main rule book,
[`Manav-Design-Rull-Book`](https://github.com/Manav9495/Manav-Design-Rull-Book).

## Licences

This repository is governed by the licence in the root [`LICENSE`](LICENSE) file
(PolyForm Noncommercial). The other licence texts are kept in the [`licences/`](licences)
directory for reference and apply only to the asset types listed for them — they do
not all govern the same files at the same time.

| Licence | Applies to | Text file |
| --- | --- | --- |
| ManavPortfolio Proprietary | UI/UX case studies · Product design concepts · Design systems | [licences/LICENSE-ManavPortfolio-Proprietary.txt](licences/LICENSE-ManavPortfolio-Proprietary.txt) |
| PolyForm Noncommercial | Personal websites · React applications | [licences/LICENSE-PolyForm-Noncommercial-1.0.0.txt](licences/LICENSE-PolyForm-Noncommercial-1.0.0.txt) |
| CC BY-NC 4.0 | AI Agent Skills · Prompt collections | [licences/LICENSE-CC-BY-NC-4.0.txt](licences/LICENSE-CC-BY-NC-4.0.txt) |
| CC BY-NC-ND 4.0 | Original illustrations | [licences/LICENSE-CC-BY-NC-ND-4.0.txt](licences/LICENSE-CC-BY-NC-ND-4.0.txt) |

For licensing or collaboration enquiries, write to
[contact@manavportfolio.in](mailto:contact@manavportfolio.in).
