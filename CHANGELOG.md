# Changelog

All notable changes to this project are documented here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/). Until 1.0.0, minor versions may include breaking changes.

## [Unreleased]

### Changed
- Error pages, including the 404, now have the username search built in (prefilled with what you typed, so a typo is one edit away) and a lost star that wanders around the reticle. It stays still if you prefer reduced motion.

### Fixed
- The username search accepts `@username` and stray spaces again: they are stripped before checking, instead of the browser rejecting them.

## [1.0.0] - 2026-12-15

### Added
- Share buttons next to the chart download: X, Bluesky and LinkedIn links with a ready-made post, plus the native share sheet (with the PNG card) where the browser supports it.
- Profile README card: `/u/<username>.svg` (with `?theme=night` and `?year=YYYY`), a small self-contained SVG chart to embed in a GitHub profile, with a copyable snippet on each user page.
- Free chart download: the planisphere as a 4:5 card with your name, numbers, archetype and link, as PNG (to share) or SVG with embedded fonts (to print at any size). Generated in the browser.
- Binary companion: the AI agent or person who co-authored most of your commits, from `Co-authored-by` lines in your public commits. Shown in the observation log and as a second star orbiting the globe. It orbits once every ~35 s, twinkles and trails a comet tail that stretches with its speed. On hover it brakes smoothly to a crawl (without stopping), flares, sends out a ripple and shows a gravity thread to your globe, then speeds back up when you move away.
- Year selector: `/u/<username>/<year>` charts any year from when the account was created to now, with links to every year on each user page.
- Deployment to Cloudflare Workers on `wrapped.iagoporto.com` with the `cf` CLI (`npm run deploy`).
- Discreet link to the author's portfolio (iagoporto.com) in the footer.
- Favicons (SVG, ICO, Apple touch, Android and maskable icons) and a web app manifest, replacing Astro's default icon.
- Social card for every page: Open Graph and Twitter `summary_large_image` tags with a 1200×630 star-chart image.
- Basic SEO: descriptions, canonical URLs, `robots.txt`, `sitemap.xml`, JSON-LD, and `noindex` on per-user and error pages.
- `llms.txt` and clearer form labels so AI agents and browser assistants can use the site.
- A 404 page in the atlas style.

### Removed
- "Prints open soon" and all plans for paid posters: the project is free. Lemon Squeezy is gone from the docs, config and security rules.

### Changed
- Past years are cached for 24 h instead of 6 h, since they barely change.
- URLs have no trailing slash: `/demo` instead of `/demo/`.

### Fixed
- The README-card snippet wraps onto several lines instead of scrolling sideways.
- Missing space before the *Source* link in the footer.

## [0.1.0] - 2026-12-13

First working version: any public GitHub username gets a live wrapped.

### Added
- Live wrapped at `/u/<username>`, rendered on demand on Cloudflare Workers with data from the GitHub GraphQL API.
- Edge cache (Cloudflare Cache API): 6 h for results, 1 h for unknown users.
- Username validation, opt-out list, per-IP burst limiter and an 8 s timeout on GitHub calls.
- Error pages in the atlas style: invalid username (400), not found or opted out (404), too many requests (429), GitHub unreachable (503).
- Security headers on every page (strict CSP with `script-src 'self'`), defined once and mirrored in `public/_headers`.
- Landing search goes to the live page, with a no-JavaScript fallback at `/u?u=<username>`.
- Unit tests with Vitest (29 tests), run in CI.
- `cloudflare.config.ts` declaring the `GITHUB_TOKEN` secret.

### Earlier work included in this release
- Celestial-atlas design: landing page, 3D celestial globe (Three.js) and printable planisphere (SVG).
- Pure stats and rule-based developer archetypes.
- Sample wrapped at `/demo` built from bundled public data.
- Agent and security rules (`AGENTS.md`), CI with type-check, build, audit, gitleaks and CodeQL.

[Unreleased]: https://github.com/IagoPorto/git-wrapped-3d/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/IagoPorto/git-wrapped-3d/compare/v0.1.0...v1.0.0
[0.1.0]: https://github.com/IagoPorto/git-wrapped-3d/releases/tag/v0.1.0
