# vexoul.net

<!-- conventions:begin: synced from vexouLuna/conventions; edit it there, then run `conventions sync` -->
[![CI](https://github.com/vexouLuna/vex-root/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/vexouLuna/vex-root/actions/workflows/ci.yml?query=branch%3Amain)
[![publish](https://github.com/vexouLuna/vex-root/actions/workflows/publish.yml/badge.svg?branch=main)](https://github.com/vexouLuna/vex-root/actions/workflows/publish.yml?query=branch%3Amain)
[![conventions v4.3.0](https://img.shields.io/badge/conventions-v4.3.0-blue)](https://github.com/vexouLuna/conventions/tree/v4.3.0)
[![websites_vexoul-net](https://status.vexoul.net/api/v1/endpoints/websites_vexoul-net/health/badge.svg)](https://status.vexoul.net)
[![websites_vexoul-net uptime 7d](https://status.vexoul.net/api/v1/endpoints/websites_vexoul-net/uptimes/7d/badge.svg)](https://status.vexoul.net)
<!-- conventions:end -->

The root site: links, socials, stream status and the OBS browser sources. Vue 3 + TypeScript on the shared
[`@vex/ui`](https://github.com/vexouLuna/vex-ui) design ("Deep Field").

```bash
npm install
npm run dev         # http://localhost:5173
npm run typecheck   # vue-tsc
npm run build       # → dist/
git config core.hooksPath .conventions/githooks   # once per clone: branch-name rules, see CONTRIBUTING.md
```

`main` is merge-only and branches follow [Conventional Branch](https://conventional-branch.github.io/)
(`feature/…`, `bugfix/…`, `hotfix/…`, `release/…`, `chore/…`). See [CONTRIBUTING.md](CONTRIBUTING.md).

## Pages

| path | what |
|---|---|
| `/` | links, and a stream card from the archive API: the live stream (`/streams?is_live=true`) or, offline, the latest VOD; both link to the past streams |
| `/account` | the signed-in visitor's profile (Twitch name and avatar, member since) with sign out everywhere, reconnect Twitch, clear watch progress, the uploaded overlay files (list, delete) and forget me, all against vex-auth; signed out, a sign-in prompt. The header's account menu links here |
| `/permissions` | for vex-auth's admins (`AUTH_ADMIN_IDS`): who may do what on every site, with each site's own admins locked, and a log of changes. vex-auth keeps it; a new service there gets its name in `src/lib/permissions.ts`. Names come from doomtp-bot's public lookup, which must list this origin (`USER_LOOKUP_ORIGINS`) |
| `/obs_sources` | a form per OBS browser source that builds its link (copy, open, or load one back from a pasted link); signed in, named presets of the settings are kept in vex-auth (`/v2/presets/obs.<id>`), and a preset's own link (`?p=<public id>`) makes the overlay read the preset from vex-auth, so editing it changes the source. Sounds and images are uploaded to vex-auth (`/v2/files`) or given as https links. The sources are listed in `src/lib/overlays.ts`; one can live on another site (the chat overlay is dtp.vexoul.net's `/overlay/:login`, built from doomtp-bot's live chat feed): its entry has a `base` instead of a `page`, and a `{key}` in its path takes that setting (the channel) |
| `/obs_sources/countdown?h=&m=&s=&text=` | transparent countdown for OBS; no site chrome |
| `/tools/httpsredirect#r=` | opens the URL-encoded app link in `r` (`obsidian://…`, `steam://…`) and closes its tab (except the first time for each app, so the browser's "allow this site" prompt can be answered), for places that only open https links; `r` is in the fragment, so it never reaches the server, and web links and `javascript:`/`data:` are refused |
| anything else | 404 |

The logo is `public/logo.svg`; each link's icon is `public/links/<icon>.svg`, named by its `icon` in
[`src/lib/links.ts`](src/lib/links.ts). A link without one shows a `VxPlaceholder`.

## Assets still needed

- An icon for the keeki_dechu VODs link (`KEEKIVODS_LINK`): put it in `public/links/` and set its `icon`.

## Config

`VITE_ARCHIVE_API` sets the archive API base URL (see `.env.example`). It defaults to the public one that
vods.vexoul.net uses.

## Publishing

`.github/workflows/publish.yml` runs the checks, builds, and pushes `dist/` to the `deploy` branch on every
merge to `main`. The shared design is pinned to a vex-ui tag in `package.json`; Renovate opens the bumps.

## Infrastructure

This repo is host-agnostic: it builds and publishes, nothing more. Details about where or how the site is
hosted (machines, addresses, proxy or tunnel config, server paths, deploy scripts) belong in the private
`homelab-docs` repo and must never be committed here. `.gitignore` blocks `.env*` (except `.env.example`),
`*.local.*` and `/deploy.local/` so local host files can't slip in.
