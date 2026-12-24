# Nuxt Feature Starter

A Nuxt 4 template organized by **feature** instead of file type. Each feature owns its components, composables, stores, pages, types, translations, middleware and layouts — so a large project stays easy to navigate, and a feature can be added, switched off or deleted as one unit.

[![CI](https://github.com/orazchollaev/nuxt-feature-starter/actions/workflows/ci.yml/badge.svg)](https://github.com/orazchollaev/nuxt-feature-starter/actions/workflows/ci.yml)

→ **[Live Demo](https://nuxt-feature-starter.vercel.app)**

## Contents

- [Quick start](#quick-start)
- [Project structure](#project-structure)
- [Anatomy of a feature](#anatomy-of-a-feature)
- [Example features](#example-features)
- [Routing](#routing)
- [Feature boundaries](#feature-boundaries)
- [Creating a feature](#creating-a-feature)
- [Feature manifest](#feature-manifest-featurejson)
- [Middleware and layouts](#middleware-and-layouts)
- [Internationalization](#internationalization)
- [Optional modules: SEO and PWA](#optional-modules-seo-and-pwa)
- [Theming](#theming)
- [Code quality](#code-quality)
- [Scripts](#scripts)
- [Contributing](#contributing)

---

## Quick start

```bash
pnpm install
pnpm dev          # http://localhost:1010
```

Then scaffold your first feature:

```bash
pnpm create:feature blog --all
```

and open `/blog`. No imports, route files or config edits are needed — the hooks in [`config/hooks/`](config/hooks) pick the feature up automatically.

---

## Project structure

```
app/
├── features/            ← everything domain-specific lives here
│   └── todo/
├── components/layout/   ← app-wide components (Header, Footer)
├── layouts/             ← app-wide layouts
├── pages/index.vue      ← home page
└── assets/index.css     ← theme variables
config/
├── hooks/               ← the feature-based auto-registration logic
├── scripts/             ← create-feature generator
└── modules.ts           ← switches for the optional modules (SEO, PWA)
i18n/                    ← app-wide translations
shared/  server/         ← code shared across features / Nitro server
```

The rule of thumb: code used by **one** feature stays inside it; code used by **several** goes to `app/components`, `app/composables` or `shared/`.

---

## Anatomy of a feature

Every feature is a folder in `app/features/<name>/`. All sub-folders are optional — create only what you need.

| Folder / file  | What goes in                          | How it is registered                                                                  |
| -------------- | ------------------------------------- | ------------------------------------------------------------------------------------- |
| `components/`  | Vue components                        | Auto-imported with prefix: `FTodoItem`                                                |
| `composables/` | `useX()` functions                    | Auto-imported globally                                                                |
| `stores/`      | Pinia stores                          | Auto-imported globally                                                                |
| `utils/`       | Plain helper functions                | Auto-imported globally                                                                |
| `types/`       | TypeScript types                      | **Not** auto-imported — import them explicitly                                        |
| `pages/`       | Route pages, folders may be nested    | `pages/index.vue` → `/todo`, `pages/[id].vue` → `/todo/:id` — see [routing](#routing) |
| `locales/`     | One file per language                 | Namespaced by feature: `t('todo.add')`                                                |
| `middleware/`  | Route middleware                      | Prefixed by feature: `todo-auth`                                                      |
| `layouts/`     | Layouts                               | Prefixed by feature: `todo-default`                                                   |
| `index.ts`     | The feature's public API              | The only file other code may import from — see [boundaries](#feature-boundaries)      |
| `feature.json` | Manifest: on/off switch, dependencies | Read by every hook, see [below](#feature-manifest-featurejson)                        |

Components are prefixed with `F` + the feature name, so names never collide between features:

```
features/todo/components/Item.vue      →  <FTodoItem />
features/blog/components/Card.vue      →  <FBlogCard />
features/blog/components/ui/Tag.vue    →  <FBlogUiTag />
```

---

## Example features

Three small features ship with the template. Each shows a different part of the architecture — read them, copy what you need, delete the rest.

| Feature | Shows                                                                                                                                            | Look at                                                   |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------- |
| `todo`  | The basics: components with prefix, a store, i18n, an `index.ts`                                                                                 | `components/`, `stores/`, `locales/`                      |
| `auth`  | **Routes at the site root** (`/login`, `/account`), **route middleware** (`auth-guard`, `auth-guest`), **its own layout** (`auth-centered`)      | `feature.json` (`routePrefix`), `middleware/`, `layouts/` |
| `notes` | **Nested and dynamic routes** (`/notes`, `/notes/new`, `/notes/:id`), **utils**, a store persisted in `localStorage`, a **dependency** on `auth` | `pages/`, `utils/`, `feature.json` (`dependencies`)       |

`auth` is a demo: any name signs you in and is kept in a cookie. Replace the cookie in `auth/stores/auth.store.ts` with a real session from your backend — the guards, pages and the rest of the app need no change. `notes` reads `auth`'s `User` type through `~/features/auth`, the way [boundaries](#feature-boundaries) require, and protects its pages with `definePageMeta({ middleware: "auth-guard" })`.

Remove an example by deleting its folder. `notes` needs `auth`; deleting `auth` alone stops the build with a clear message until you also delete `notes` or drop its dependency.

---

## Routing

Pages inside `features/<name>/pages/` are mounted under `/<name>`, following Nuxt's file-based conventions — including nested folders:

| File in `pages/`     | Route (feature `shop`) |
| -------------------- | ---------------------- |
| `index.vue`          | `/shop`                |
| `products/index.vue` | `/shop/products`       |
| `products/[id].vue`  | `/shop/products/:id`   |
| `docs/[...slug].vue` | `/shop/docs/*`         |
| `[[page]].vue`       | `/shop/:page?`         |
| `a/b/deep.vue`       | `/shop/a/b/deep`       |

**Nested routes.** A page next to a folder of the same name becomes a layout route; its children render inside its `<NuxtPage />`:

```
pages/settings.vue          → /shop/settings           (contains <NuxtPage />)
pages/settings/index.vue    → /shop/settings           (child)
pages/settings/profile.vue  → /shop/settings/profile   (child)
```

**Routes at the site root.** Some features own top-level URLs — `/login`, `/pricing`. Set `routePrefix` in the manifest:

```json
{ "name": "auth", "routePrefix": "/" }
```

`pages/login.vue` of that feature is then served at `/login`. Create one with `pnpm create:feature auth --root`.

**Conflicts fail loudly.** If two pages end up on the same URL — two root features both having `login.vue`, or a feature claiming `/` that `app/pages/index.vue` already serves — the build stops and names both files (in dev it warns and skips the later one). A single page can still override its own URL with `definePageMeta({ path: "…" })`.

---

## Feature boundaries

A feature is imported **only through its `index.ts`**. This is enforced by an ESLint rule ([`config/eslint/feature-boundaries.mjs`](config/eslint/feature-boundaries.mjs)), so features cannot quietly grow into each other:

```ts
// app/features/blog/index.ts — what `blog` offers to the rest of the app
export type { Post } from "./types/post.type"
```

```ts
import type { Post } from "~/features/blog" // ✓ public API
import type { Post } from "~/features/blog/types/post.type" // ✗ reaches into blog
import { slugify } from "../blog/utils/slugify" // ✗ same, via a relative path
```

- Files **inside** a feature may import each other freely.
- Files **outside** — other features, `app/pages`, `app/components`, layouts — must go through the feature root.
- Composables, stores and components are auto-imported globally and are not affected, so `index.ts` only needs to list what is imported explicitly: types, constants and similar.

If a feature genuinely needs something from another one, export it from that feature's `index.ts`, and declare the relation in `feature.json` → `dependencies`.

---

## Creating a feature

```bash
pnpm create:feature <name> [flags]
```

| Flag                | Adds                                                      |
| ------------------- | --------------------------------------------------------- |
| `--with-store`      | Pinia store                                               |
| `--with-i18n`       | `locales/en.ts` and `locales/fr.ts`                       |
| `--with-middleware` | `middleware/guard.ts`                                     |
| `--with-layout`     | `layouts/default.vue`                                     |
| `--root`            | Mount the pages at the site root, see [routing](#routing) |
| `--no-page`         | Skip `pages/index.vue`                                    |
| `--no-component`    | Skip `components/Empty.vue`                               |
| `--all`             | Store, i18n, middleware and layout                        |

Run `pnpm create:feature --help` to print these flags.

`<name>` must start with a letter and may only contain lowercase letters, numbers and hyphens. A `feature.json`, an `index.ts`, a type file and a composable are always generated.

Removing a feature is just deleting its folder — or set `"enabled": false` in its manifest to keep the code but ignore it.

---

## Feature manifest (`feature.json`)

An optional file at the root of a feature that tells the build how to treat it:

```json
{
  "name": "blog",
  "enabled": true,
  "dependencies": ["todo"]
}
```

| Field          | Meaning                                                                                                                     |
| -------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `name`         | Must equal the folder name — a mismatch stops the build (catches copy/paste mistakes)                                       |
| `enabled`      | `false` makes every hook skip the feature: no routes, components, stores, locales, middleware or layouts                    |
| `routePrefix`  | Where the pages are mounted. Default `"/<name>"`; `"/"` mounts them at the site root                                        |
| `dependencies` | Other features this one needs. If one is missing or disabled, startup fails with a clear message instead of a runtime error |

**Why it is useful**

- **Feature flags at build time** — ship a branch with an unfinished feature switched off, without deleting code.
- **Safe removal** — disabling a feature other features rely on is reported immediately.
- **No manifest, no problem** — a feature without `feature.json` is simply enabled.

Disable features without editing any file, e.g. for a lighter CI build:

```bash
NUXT_DISABLED_FEATURES=blog,todo pnpm build
```

Restart the dev server after changing a manifest.

---

## Middleware and layouts

Both are registered with the feature name as a prefix, so two features can each have a `guard` or a `default`.

```
features/admin/middleware/auth.ts          →  "admin-auth"
features/admin/middleware/audit.global.ts  →  runs on every route
features/admin/layouts/default.vue         →  "admin-default"
```

```vue
<script setup lang="ts">
definePageMeta({ middleware: "admin-auth", layout: "admin-default" })
</script>
```

A layout must render `<slot />`. A middleware follows the usual Nuxt shape:

```ts
export default defineNuxtRouteMiddleware((to) => {
  if (!isLoggedIn()) return navigateTo("/login")
})
```

---

## Internationalization

- App-wide strings live in [`i18n/locales/`](i18n/locales) (`layout.*`, `home.*`, `error.*`).
- Feature strings live in `features/<name>/locales/<lang>.ts` and are namespaced automatically: a file exporting `{ todo: { add: "Add" } }` is read with `t('todo.add')`.

To add a language, add it to `i18n.locales` in [`nuxt.config.ts`](nuxt.config.ts), then create `i18n/locales/<code>.ts` and `<code>.ts` files in each feature's `locales/` folder.

---

## Optional modules: SEO and PWA

Both are installed but **off by default**. Switch them on in [`config/modules.ts`](config/modules.ts) and restart the dev server:

| Flag          | Module           | Adds                                                    |
| ------------- | ---------------- | ------------------------------------------------------- |
| `seo.enabled` | `@nuxtjs/seo`    | `sitemap.xml`, `robots.txt`, canonical URLs, schema.org |
| `pwa.enabled` | `@vite-pwa/nuxt` | Web manifest, service worker, installable offline app   |

Before enabling:

- **SEO** — set `seo.site.url` to your production URL. The module moves your `public/robots.txt` to `public/_robots.txt` (the rules are kept). Open Graph images are off until you install a renderer: `npx nuxt-og-image enable takumi`.
- **PWA** — the icons in `public/pwa-192x192.png` and `pwa-512x512.png` are placeholders; replace them with your own. The service worker is disabled in dev and built only by `pnpm build`.

Not planning to use one? Remove its package (`pnpm remove @nuxtjs/seo`) and its block in `config/modules.ts`.

---

## Theming

All colors, the radius and the fonts are CSS variables in [`app/assets/index.css`](app/assets/index.css). Change `--accent` to re-color the whole app; the dark theme overrides the same variables under `.dark`. The color mode (light / dark) is handled by `@nuxtjs/color-mode` and toggled in the header.

---

## Code quality

| Tool                    | Role                                                                                                                                                  |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| **oxlint**              | Fast first pass over JS/TS (rules in [`.oxlintrc.json`](.oxlintrc.json))                                                                              |
| **ESLint**              | Vue and Nuxt rules, plus the [feature boundary rule](#feature-boundaries); rules oxlint already covers are switched off, so nothing is reported twice |
| **Prettier**            | Formatting                                                                                                                                            |
| **Husky + lint-staged** | On commit: oxlint → ESLint → Prettier on the staged files                                                                                             |
| **commitlint**          | Commit messages must follow [Conventional Commits](https://www.conventionalcommits.org): `feat: …`, `fix: …`, `docs: …`, `chore: …`                   |

---

## Scripts

| Command                        | Description                  |
| ------------------------------ | ---------------------------- |
| `pnpm dev`                     | Dev server on port 1010      |
| `pnpm build`                   | Production build             |
| `pnpm preview`                 | Preview the production build |
| `pnpm generate`                | Static site generation       |
| `pnpm create:feature <name>`   | Scaffold a feature           |
| `pnpm lint` / `lint:fix`       | oxlint + ESLint              |
| `pnpm format` / `format:check` | Prettier                     |
| `pnpm typecheck`               | Type check with vue-tsc      |

---

## Contributing

Bug reports, ideas and pull requests are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md).

---

## License

MIT
