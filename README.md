<div align="center">

# 🌌 Git Wrapped 3D

**Your year on GitHub, charted like the night sky.**

Type any public GitHub username and get your year in code (contributions, streaks, languages, top repos and your developer archetype), drawn as a celestial atlas: an interactive 3D globe where every day is a star, plus a star chart you can download, share or put on your profile.

[![Astro](https://img.shields.io/badge/Astro-BC52EE?logo=astro&logoColor=white)](https://astro.build)
[![Three.js](https://img.shields.io/badge/Three.js-000000?logo=threedotjs&logoColor=white)](https://threejs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Cloudflare](https://img.shields.io/badge/Cloudflare_Workers-F38020?logo=cloudflare&logoColor=white)](https://workers.cloudflare.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![CI](https://github.com/IagoPorto/git-wrapped-3d/actions/workflows/ci.yml/badge.svg)](https://github.com/IagoPorto/git-wrapped-3d/actions/workflows/ci.yml)
[![Version](https://img.shields.io/github/package-json/v/IagoPorto/git-wrapped-3d?label=version)](CHANGELOG.md)
[![CodeQL](https://github.com/IagoPorto/git-wrapped-3d/actions/workflows/codeql.yml/badge.svg)](https://github.com/IagoPorto/git-wrapped-3d/actions/workflows/codeql.yml)

### 👉 [wrapped.iagoporto.com](https://wrapped.iagoporto.com)

<a href="https://wrapped.iagoporto.com/u/IagoPorto">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://wrapped.iagoporto.com/u/IagoPorto.svg?theme=night">
    <img alt="Example card: a year of GitHub contributions charted as a star map" src="https://wrapped.iagoporto.com/u/IagoPorto.svg" width="480" height="180">
  </picture>
</a>

Free, no sign-up, no cookies.

</div>

---

## ✨ Features

- 🔎 **No sign-up.** Just type a public GitHub username.
- 🌐 **Your year as a celestial globe.** Every day is a star: its size is how much you contributed, its position is the date and weekday. Drag to rotate, hover to read a star.
- 🌟🌟 **Binary companion.** Who co-writes your commits most: an AI agent (Claude, Copilot, Cursor, Codex, Devin…) or a person. It orbits your globe as a second star, comet tail included.
- 🗓️ **Any year.** Jump between every year since the account was created, each with its own shareable link.
- 📊 **Year in numbers.** Total contributions, longest streak, best day and month, PRs, reviews and issues.
- 🧬 **Languages and top repos** you worked on this year.
- 🎭 **Developer archetype.** Are you *The Marathoner*, *The Weekend Warrior* or *The Polyglot*? Computed from your activity with simple rules, no AI.
- 🤖 **Agent-friendly.** Stable URLs (`/u/<username>`), stats as plain HTML text, a no-JS search form and an [`llms.txt`](public/llms.txt) that explains how to use the site.
- 🗺️ **Free downloadable chart.** The same sky flattened into a 2D planisphere, as a 4:5 card with your name, numbers and archetype: PNG to share, SVG to print at any size. Made in your browser.
- 📣 **One-click sharing.** X, Bluesky and LinkedIn buttons with a ready-made post, or your phone's share sheet with the card attached.
- 🏷️ **Profile README card.** `/u/<username>.svg` is a small live chart for your GitHub profile README (`?theme=night` for dark, `?year=YYYY` for another year). Each user page has the snippet ready to copy:
  ```md
  [![My year in code](https://wrapped.iagoporto.com/u/<username>.svg)](https://wrapped.iagoporto.com/u/<username>)
  ```
- 🖼️ **Link previews** on X, LinkedIn, Bluesky and chat apps (Open Graph + Twitter card). For now every page shares the same preview image.

## 🧱 How it works

```
/u/<username>       (page)
/u/<username>.svg   (README card)
        │
        ▼
Astro on a Cloudflare Worker
        │  1. validate username (400 if invalid)
        │  2. per-IP burst limit, opt-out list
        │  3. edge cache hit? ──▶ render
        ▼
GitHub GraphQL API (public data only, 8 s timeout)
        │
        ├─ 2nd query: your commit messages → co-authors
        ├─ normalize + cache (6 h this year, 24 h past years)
        └─ compute stats + archetype ──▶ render the 3D globe or the SVG card
```

- Only **public** profile data is used. No login, no private repos.
- Results are cached at the edge (Cloudflare Cache API) to stay well within GitHub's API rate limits: 6 h for the current year and 24 h for finished years, which barely change. Unknown users are cached as misses for 1 h.
- The **binary companion** comes from `Co-authored-by` lines (and footers like *Generated with Claude Code*) in the user's own commits on the default branch of their 10 most active public repos, up to 100 commits each. Only names are shown, never emails. Agents that don't sign their commits, like inline autocomplete, can't be detected. If this second query fails, the page still renders without it.
- The README card (`/u/<username>.svg`) reuses the same cached data. It's a self-contained SVG with every text XML-escaped, and requests from GitHub's image proxy (`github-camo`) skip the per-IP limit, since every README on GitHub shares its few IPs.
- The downloadable card and the share image are drawn **in the browser** from the page's own chart, so they cost no server time.
- Every error has its own page and status: invalid username (400), not found or opted out (404), too many requests (429), GitHub unreachable (503).
- Security headers (strict CSP with `script-src 'self'`, `nosniff`, `frame-ancestors 'none'`…) are set on every page.

## 🛠️ Tech stack

| Layer | Tech |
|---|---|
| Frontend | [Astro](https://astro.build), [Three.js](https://threejs.org), TypeScript |
| Server | Astro on Cloudflare Workers ([`@astrojs/cloudflare`](https://docs.astro.build/en/guides/integrations-guide/cloudflare/)) |
| Cache | Cloudflare Cache API |
| Tests | [Vitest](https://vitest.dev) |
| Data | GitHub GraphQL API |

## 🚀 Getting started

Requires Node (version in [`.nvmrc`](.nvmrc)).

```bash
git clone https://github.com/IagoPorto/git-wrapped-3d.git
cd git-wrapped-3d
npm install
cp .env.example .dev.vars   # then put your GitHub token in .dev.vars
npm run dev                 # http://localhost:4321
```

### GitHub token

Live charts need a GitHub token to call the GraphQL API. It only reads public data, so it needs **no permissions at all**:

1. Go to **GitHub → Settings → Developer settings → [Fine-grained tokens](https://github.com/settings/personal-access-tokens/new)**.
2. Name it `git-wrapped`, choose an expiration, set *Repository access* to **Public repositories (read-only)** and add **no permissions**.
3. Paste it into `.dev.vars` as `GITHUB_TOKEN=…`. The file is git-ignored. Never commit it.

Without a token, `/demo` still works and `/u/<username>` shows a friendly 503 page.

| Script | What it does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run check` | Type-check the project |
| `npm test` | Unit tests (stats, archetypes, GitHub fetching, co-authors, README card, security headers) |
| `npm run build` | Production build for Cloudflare Workers |
| `npm run deploy` | Build and deploy to Cloudflare (`cf deploy`) |

| Route | What you'll see |
|---|---|
| `/` | Landing page with the username search and a sample star chart |
| `/u/<username>` | The live wrapped for any public GitHub user, for the current year (needs `GITHUB_TOKEN`) |
| `/u/<username>/<year>` | The same for any year from when the account was created (2008 at the earliest) to now. The page links to every available year |
| `/u/<username>.svg` | Small SVG card for profile READMEs. Optional `?theme=night` and `?year=YYYY` |
| `/u?u=<username>` | Form fallback without JavaScript: redirects to `/u/<username>` |
| `/demo` | A full wrapped built from a bundled sample of public data, works with no token |

Environment variables are documented in [`.env.example`](.env.example).

### Deploying

The site runs on Cloudflare Workers at **[wrapped.iagoporto.com](https://wrapped.iagoporto.com)**. Name, domain and bindings live in [`cloudflare.config.ts`](cloudflare.config.ts). It's served on a custom domain only (`workersDev: false`), because the Cache API doesn't work on `*.workers.dev`.

**Automatic deploys (how it runs today).** The Worker is connected to this repo with Cloudflare **Workers Builds**:

- Every merge to `main` builds and deploys on its own, in about 1–3 minutes.
- Every PR gets a *Workers Builds* check that must pass, like the rest of CI.
- Build command: `npm run build`. Deploy command: `npx cf deploy --prebuilt --force`. `--force` is needed because the dashboard's settings and `cloudflare.config.ts` otherwise clash and abort the deploy.
- The custom domain `wrapped.iagoporto.com` was added by hand under **Settings → Domains & Routes**.
- The GitHub token is a secret set in the dashboard: **Workers & Pages → git-wrapped-3d → Settings → Variables and Secrets → Add → Secret**, named `GITHUB_TOKEN`. Use a separate token from your local one, and never pass it on the command line, where it would end up in your shell history.

**Manual deploy** (rarely needed): log in once with `npx cf auth login`, then run `npm run deploy`. Try `npx cf deploy --dry-run` first.

### Project structure

```
cloudflare.config.ts           # Worker name and bindings (declares the GITHUB_TOKEN secret)
src/
├── components/
│   ├── CelestialGlobe.astro   # interactive 3D globe (Three.js)
│   ├── Planisphere.astro      # 2D star chart (SVG)
│   ├── WrappedView.astro      # the full wrapped for one user
│   └── ErrorPlate.astro       # error pages in the atlas style
├── lib/
│   ├── github.ts              # GraphQL query, types, normalization
│   ├── fetchYear.ts           # validation, cache, GitHub call, error mapping
│   ├── stats.ts               # pure stats + rule-based archetypes
│   ├── companions.ts          # co-author detection (AI agents and people)
│   ├── badge.ts               # SVG card for profile READMEs (pure)
│   ├── chartCard.ts           # browser-only: downloadable PNG/SVG card
│   ├── edgeCache.ts           # Cloudflare Cache API adapter
│   ├── rateLimit.ts           # per-IP burst limiter
│   ├── securityHeaders.ts     # CSP and friends (mirrored in public/_headers)
│   ├── optout.ts              # usernames excluded on request
│   └── demo.ts                # sample data for /demo
├── data/fixtures/             # public-data samples used in development and tests
├── layouts/Base.astro
├── middleware.ts              # adds security headers to on-demand pages
├── pages/                     # /, /demo, /u, /u/[username]/[...year], /u/[username].svg, 404
└── styles/global.css          # design tokens: paper, ink, vermilion
public/
├── favicon.svg / favicon.ico  # icon (globe + vermilion star), plus PNGs for iOS/Android
├── og.png                     # 1200×630 social card
├── site.webmanifest           # install / home-screen metadata
├── robots.txt, sitemap.xml    # search engines (per-user pages are noindex)
├── llms.txt                   # how AI agents should use the site
└── _headers                   # security headers for static files
```

## 🔎 SEO, sharing and agents

- Every page has a description, canonical URL, Open Graph and Twitter `summary_large_image` tags, pointing at [`public/og.png`](public/og.png).
- Per-user and error pages send `noindex`. They can be shared and previewed, but search engines won't list people's pages.
- `robots.txt` allows every crawler, including AI agents. [`llms.txt`](public/llms.txt) tells them the URL pattern and status codes, and the home page has `WebApplication` JSON-LD with a `SearchAction`.
- URLs have no trailing slash or `.html` (`/demo`, not `/demo/`).

## 🙈 Opting out

Don't want your profile charted? Open an issue and it will be added to [`src/lib/optout.ts`](src/lib/optout.ts).

## 🎨 Design

A **celestial atlas**, not a dashboard: aged paper, night-blue ink and a single vermilion accent for what matters (your streak, calls to action). Type is [Fraunces](https://fonts.google.com/specimen/Fraunces) for display and [IBM Plex Mono](https://fonts.google.com/specimen/IBM+Plex+Mono) for data, both self-hosted. Pages are laid out like scientific plates: catalogue numbers, roman numerals and hatched bars instead of colour fills.

## 🤝 Contributing

PRs are welcome! Please read [`AGENTS.md`](AGENTS.md) first. It contains the project conventions and **security rules** that apply to humans and AI agents alike.

- Work in a branch (`feat/…`, `fix/…`, `chore/…`, `docs/…`) and open a pull request. Nothing is committed straight to `main`.
- Update this README in the same PR whenever you change features, setup or the roadmap.
- Add your change to the `Unreleased` section of [`CHANGELOG.md`](CHANGELOG.md). Releases bump the version in `package.json` ([SemVer](https://semver.org/)) and are tagged `vX.Y.Z`.
- CI (type-check, tests, build, audit, secret scan, CodeQL) must be green before merging.

Found a security issue? See [`SECURITY.md`](SECURITY.md).

## 🗺️ Roadmap

- [x] Compute yearly stats (pure functions, checked against real data)
- [x] Fetch live data from the GitHub API (on-demand page + edge cache)
- [ ] Rate-limiting rule at the Cloudflare edge (WAF)
- [x] Developer archetypes
- [x] 3D celestial globe of the contribution year
- [x] Planisphere (2D star chart)
- [x] Year selector
- [x] Binary companion (most frequent co-author, human or AI)
- [x] SEO basics, favicons, social card and `llms.txt`
- [x] Free downloadable chart card (PNG + SVG)
- [x] Share buttons
- [x] Profile README card (`/u/<username>.svg`)
- [x] Live at [wrapped.iagoporto.com](https://wrapped.iagoporto.com), deployed on every merge
- [ ] Per-user link previews (Open Graph image with the user's own sky)
- [ ] Story-style walkthrough of the year
- [ ] Launch 🚀

## ⚖️ Disclaimer

Git Wrapped 3D is an independent project. It is **not affiliated with, endorsed by or sponsored by GitHub, Inc.** GitHub is a trademark of GitHub, Inc.

## 📄 License

[MIT](LICENSE) © Iago Porto
