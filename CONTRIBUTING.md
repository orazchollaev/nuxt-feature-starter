# Contributing

Thanks for helping out! Bug reports, ideas and pull requests are all welcome.

## Setup

You need [Node.js](https://nodejs.org) and [pnpm](https://pnpm.io). CI runs on Node 26 and pnpm 12.

```bash
git clone https://github.com/<your-username>/nuxt-feature-starter.git
cd nuxt-feature-starter
pnpm install
pnpm dev # http://localhost:1010
```

## Where things live

| Path                                | What it is                                                            |
| ----------------------------------- | --------------------------------------------------------------------- |
| `app/features/`                     | Example features. Import a feature only through its `index.ts`        |
| `config/hooks/`                     | Build hooks that register pages, components, stores, locales and more |
| `config/scripts/create-feature.mjs` | The `pnpm create:feature` generator                                   |
| `config/eslint/`                    | The rule that enforces feature boundaries                             |

The [README](README.md) explains how these fit together.

## Before you open a pull request

Run the same checks as CI:

```bash
pnpm lint
pnpm format:check
pnpm typecheck
pnpm build
```

If you changed the generator, also run `pnpm create:feature my-test --all`, repeat the checks, then delete `app/features/my-test`.

## Pull requests

- For anything bigger than a small fix, open an issue first so we can agree on the approach.
- Keep each pull request to one change.
- Follow [Conventional Commits](https://www.conventionalcommits.org), for example `fix: handle features without a locale folder`. A commit hook checks this.
- Update the README when behavior changes.
