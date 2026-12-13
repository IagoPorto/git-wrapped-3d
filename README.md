<div align="center">

# 🌌 Git Wrapped 3D

**Your year on GitHub, turned into an interactive 3D world.**

Type any public GitHub username and get your year in code (contributions, streaks, languages, top repos and your developer archetype), rendered as a 3D scene you can explore and share.

[![Astro](https://img.shields.io/badge/Astro-BC52EE?logo=astro&logoColor=white)](https://astro.build)
[![Three.js](https://img.shields.io/badge/Three.js-000000?logo=threedotjs&logoColor=white)](https://threejs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Cloudflare](https://img.shields.io/badge/Cloudflare_Workers-F38020?logo=cloudflare&logoColor=white)](https://workers.cloudflare.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![CI](https://github.com/IagoPorto/git-wrapped-3d/actions/workflows/ci.yml/badge.svg)](https://github.com/IagoPorto/git-wrapped-3d/actions/workflows/ci.yml)
[![CodeQL](https://github.com/IagoPorto/git-wrapped-3d/actions/workflows/codeql.yml/badge.svg)](https://github.com/IagoPorto/git-wrapped-3d/actions/workflows/codeql.yml)

🚧 **Work in progress.** Launching December 2026.

</div>

---

## ✨ Features

- 🔎 **No sign-up.** Just type a public GitHub username.
- 🏙️ **Your year in 3D.** Every day of contributions becomes part of an explorable scene.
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

Environment variables are documented in [`.env.example`](.env.example).

## 🤝 Contributing

PRs are welcome! Please read [`AGENTS.md`](AGENTS.md) first. It contains the project conventions and **security rules** that apply to humans and AI agents alike. CI must be green before merging.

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
