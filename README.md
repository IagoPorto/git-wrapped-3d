<div align="center">

# 🌌 Git Wrapped 3D

**Your year on GitHub, charted like the night sky.**

Type any public GitHub username and get your year in code (contributions, streaks, languages, top repos and your developer archetype), drawn as a celestial atlas: an interactive 3D globe where every day is a star, plus a printable star chart.

[![Astro](https://img.shields.io/badge/Astro-BC52EE?logo=astro&logoColor=white)](https://astro.build)
[![Three.js](https://img.shields.io/badge/Three.js-000000?logo=threedotjs&logoColor=white)](https://threejs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Cloudflare](https://img.shields.io/badge/Cloudflare_Workers-F38020?logo=cloudflare&logoColor=white)](https://workers.cloudflare.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![CI](https://github.com/IagoPorto/git-wrapped-3d/actions/workflows/ci.yml/badge.svg)](https://github.com/IagoPorto/git-wrapped-3d/actions/workflows/ci.yml)
[![CodeQL](https://github.com/IagoPorto/git-wrapped-3d/actions/workflows/codeql.yml/badge.svg)](https://github.com/IagoPorto/git-wrapped-3d/actions/workflows/codeql.yml)

🚧 **Work in progress.** Launching December 2026. Right now the site renders a sample year (`/demo`); live data for any username is next.

</div>

---

## ✨ Features

- 🔎 **No sign-up.** Just type a public GitHub username.
- 🌐 **Your year as a celestial globe.** Every day is a star: its size is how much you contributed, its position is the date and weekday. Drag to rotate, hover to read a star.
- 🗺️ **Printable planisphere.** The same sky, flattened into a 2D star chart you can frame.
- 📊 **Year in numbers.** Total contributions, longest streak, best day and month, PRs, reviews and issues.
- 🧬 **Languages and top repos** you worked on this year.
- 🎭 **Developer archetype.** Are you *The Marathoner*, *The Weekend Warrior* or *The Polyglot*? Computed from your activity with simple rules, no AI.
- 🖼️ **Shareable card** for X, LinkedIn and Bluesky.
- 🎨 **Premium posters.** High-resolution posters and extra themes.

## 🧱 How it works

```
username ──▶ Cloudflare Worker ──▶ GitHub GraphQL API (public data only)
                    │
                    ├─ computes stats + archetype
                    └─ caches result
                              │
                              ▼
               Astro + Three.js renders your 3D year
```

- Only **public** profile data is used. No login, no private repos.
- Results are cached to stay well within GitHub's API rate limits.

## 🛠️ Tech stack

| Layer | Tech |
|---|---|
| Frontend | [Astro](https://astro.build), [Three.js](https://threejs.org), TypeScript |
| API | Cloudflare Workers + KV cache |
| Data | GitHub GraphQL API |
| Payments | Lemon Squeezy |

## 🚀 Getting started

Requires Node (version in [`.nvmrc`](.nvmrc)).

```bash
git clone https://github.com/IagoPorto/git-wrapped-3d.git
cd git-wrapped-3d
npm install
npm run dev      # http://localhost:4321
```

| Script | What it does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run check` | Type-check the project |
| `npm run build` | Production build |

| Route | What you'll see |
|---|---|
| `/` | Landing page with the username search and a sample star chart |
| `/demo` | A full wrapped (3D globe, observation log, printable chart) built from a sample of public data |

Environment variables are documented in [`.env.example`](.env.example).

### Project structure

```
src/
├── components/
│   ├── CelestialGlobe.astro   # interactive 3D globe (Three.js)
│   └── Planisphere.astro      # 2D printable star chart (SVG)
├── lib/
│   ├── github.ts              # GraphQL query, types, normalization
│   ├── stats.ts               # pure stats + rule-based archetypes
│   └── demo.ts                # sample data for the demo
├── data/fixtures/             # public-data samples used in development
├── layouts/Base.astro
├── pages/                     # / and /demo
└── styles/global.css          # design tokens: paper, ink, vermilion
```

## 🎨 Design

A **celestial atlas**, not a dashboard: aged paper, night-blue ink and a single vermilion accent for what matters (your streak, calls to action). Type is [Fraunces](https://fonts.google.com/specimen/Fraunces) for display and [IBM Plex Mono](https://fonts.google.com/specimen/IBM+Plex+Mono) for data, both self-hosted. Pages are laid out like scientific plates: catalogue numbers, roman numerals and hatched bars instead of colour fills.

## 🤝 Contributing

PRs are welcome! Please read [`AGENTS.md`](AGENTS.md) first. It contains the project conventions and **security rules** that apply to humans and AI agents alike.

- Work in a branch (`feat/…`, `fix/…`, `chore/…`, `docs/…`) and open a pull request. Nothing is committed straight to `main`.
- Update this README in the same PR whenever you change features, setup or the roadmap.
- CI (type-check, build, audit, secret scan, CodeQL) must be green before merging.

Found a security issue? See [`SECURITY.md`](SECURITY.md).

## 🗺️ Roadmap

- [x] Compute yearly stats (pure functions, checked against real data)
- [ ] Fetch live data from the GitHub API (Cloudflare Worker + KV cache)
- [x] Developer archetypes
- [x] 3D celestial globe of the contribution year
- [x] Printable planisphere (2D star chart)
- [ ] Story-style walkthrough of the year
- [ ] Shareable card (Open Graph image)
- [ ] Premium high-res posters and themes
- [ ] Launch 🚀

## ⚖️ Disclaimer

Git Wrapped 3D is an independent project. It is **not affiliated with, endorsed by or sponsored by GitHub, Inc.** GitHub is a trademark of GitHub, Inc.

## 📄 License

[MIT](LICENSE) © Iago Porto
