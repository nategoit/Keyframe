# Changes: Keyframe Studio v9 → improved preview (Dec 25, 2026)

Scope: a single pass over the existing static site in `dist/`. It stays dependency-free and inquiry-only, keeps the same brand, diamond mark, routes and email. Nothing has been deployed.

## GitHub Pages publish (Dec 25, 2026)

The improved static site now lives at the repository root so GitHub Pages can serve it from `main` `/` at [https://nategoit.github.io/Keyframe/](https://nategoit.github.io/Keyframe/).

- Public files from `dist/` (`index.html`, `podcast.html`, `production.html`, CSS/JS, SVG, `media/*`, `og-image.png`, `robots.txt`, `sitemap.xml`) are at the repo root, with an empty `.nojekyll`.
- Asset and navigation links use relative paths (`./style.css`, `./podcast.html`, `./production.html`, `./media/...`, `./`) so they work on the `/Keyframe/` project subpath and locally.
- Canonical, Open Graph, Twitter, sitemap, and robots URLs now use `https://nategoit.github.io/Keyframe/`, `https://nategoit.github.io/Keyframe/podcast.html`, `https://nategoit.github.io/Keyframe/production.html`, `https://nategoit.github.io/Keyframe/og-image.png`, and `https://nategoit.github.io/Keyframe/sitemap.xml`.
- `home.js` keeps the `#plans` redirect, now pointing at `./production.html#plans` (the matching packages anchor on the real estate page).
- Tests read the root site files instead of `dist/` and assert the GitHub Pages URLs. Brand, USD/ETB pricing, Dejaf YouTube proof, honest labels, and accessibility copy are unchanged.

## Pages
- **Home (`dist/index.html`)**
  - New conversion-first hero: "Podcasts edited for the world. Property filmed in Addis." It has two CTAs (the $250 pilot episode, or an Addis property quote) and the email address visible right away.
  - Explicit two-service split: Remote/worldwide podcast editing **priced in USD**, and Addis Ababa real estate only, **priced in ETB**. Each side has its deliverables and starting price.
  - Real proof: the two Dejaf TV full episodes Nathan edited, shown as click-to-load official YouTube embeds with direct YouTube links.
  - The keyboard-operable process timeline is kept with the same IDs and behaviour, restyled, and its copy tightened.
  - Contact band: mailto links with pre-filled briefs for each service, plus a copy-email button with a polite live-region confirmation.
- **Podcast (`dist/podcast.html`)**: long-form Dejaf proof and the two hosted short-form edits now sit **above** the packages. The short-form edits are labelled "Amharic audio with English captions" and "editing demonstrations, not testimonials". The page also adds:
  - a concise 3-step process
  - the exact owner-confirmed USD packages, with the Episode Pilot as the featured, primary entry CTA
  - a comparison table
  - a 5-question FAQ
  - a copyable inquiry template with mailto
  - a "nothing renews automatically" note
- **Production (`dist/production.html`)**: strictly real estate, for agents, brokers, developers and property companies. Adds clear deliverables, the exact ETB packages, a separately quoted agency/multi-listing retainer, a 4-step shoot process and a copyable quote template. `space.svg` stays labelled "Illustration · not a client property". There is no property portfolio, video or events, weddings or catering copy.

## Design & accessibility (`dist/style.css`, rewritten)
- Warm neutral palette (paper #f5f1e8, ink #17150f, rust accent #9a3a17) with editorial serif headlines, a sans body and mono labels. System fonts only, so there are no web-font requests.
- Text contrast meets WCAG AA (muted text about 6.7:1, accent about 6.2:1 on paper). There is a visible 3px focus ring, a skip link, one h1 per page, labelled sections and 44px or larger touch targets.
- Motion (subtle hero rise, hover transitions, timeline fade, smooth scroll) only runs under `prefers-reduced-motion: no-preference`.
- No layout shift: fixed aspect ratios for videos, YouTube placeholders and illustrations, plus a reserved height for the timeline copy.
- Videos: `controls`, `preload="none"`, poster-first loading, default English caption tracks, no autoplay.
- Responsive from 360px to 1440px. On narrow screens the comparison table stacks into labelled rows.

## Behaviour (`dist/site.js`, new; `dist/home.js`, copy-only edits)
- Copy-to-clipboard for the email and the templates. It falls back to `execCommand` and finally to a "select and copy manually" message. The copy buttons stay hidden until JavaScript runs.
- Lite YouTube: shows a thumbnail plus a real YouTube link (which works without JS). On click or Enter it swaps in the official `youtube-nocookie.com` iframe and moves focus to it. No third-party media is downloaded or rehosted.

## SEO & sharing
- Per-page title, description, canonical (clean routes `/`, `/podcast`, `/production`), Open Graph and Twitter card tags.
- New `dist/og-image.png` (1200×630, built from the existing diamond mark), `dist/sitemap.xml` and `dist/robots.txt`.

## Removed
- `dist/home.css`: an orphaned dark theme that no page linked.
- The empty `<a id="motion" hidden>` placeholder on the home page.

## Tests
- `tests/inquiry.test.cjs`: the banned-word regex changed from `/Demo/i` to `\bdemo\b|\(demo\)`, because the required honest label "editing demonstrations" contains "demo". The intent, no demo checkout copy, is unchanged. Package CTA counts (0/3/5) and anchor checks are unchanged.
- `tests/site.test.cjs` (new, 13 tests) checks:
  - no BEBA in `dist/`
  - per-page SEO metadata and a single h1
  - local links and assets resolve, with no `<form>`
  - every mailto goes to the business email
  - the copy button and live region exist
  - no "unlimited" or "guarantee" copy
  - the home two-service split and timeline
  - the Dejaf URLs and the proof sitting above the packages
  - both videos have captions, posters, `preload="none"` and no autoplay
  - exact USD and ETB prices, with currency separation
  - the real-estate-only wording and the labelled illustration
  - the sitemap and robots files
  - reduced-motion gating
- The billing tests and historical checkout fixtures are untouched. The fixture still contains a legacy `beba-demo-orders-v1` storage key, but it is test-only and never deployed.

## Still needed from Nathan
- Cleared English-language short-form clips.
- Real Addis property photos and walkthrough footage, with owner permission.
- Authentic, attributable testimonials.
- Confirmation that Dejaf TV allows embedding. If it doesn't, the "Watch on YouTube" links still work.
