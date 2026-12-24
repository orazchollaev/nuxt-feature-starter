import fs from "fs"
import path from "path"
import { fileURLToPath } from "url"
import * as prettier from "prettier"

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// ---------------------------------------------------------------------------
// Args & flags
// ---------------------------------------------------------------------------

const args = process.argv.slice(2)
const wantsHelp = args.includes("--help") || args.includes("-h")
const featureName = args.find((a) => !a.startsWith("-"))

const flags = {
  withStore: args.includes("--with-store"),
  withI18n: args.includes("--with-i18n"),
  withMiddleware: args.includes("--with-middleware"),
  withLayout: args.includes("--with-layout"),
  root: args.includes("--root"),
  withPage: !args.includes("--no-page"),
  withComponent: !args.includes("--no-component"),
  all: args.includes("--all"),
}

// --all enables everything
if (flags.all) {
  flags.withStore = true
  flags.withI18n = true
  flags.withMiddleware = true
  flags.withLayout = true
}

const usage = [
  "Usage: pnpm create:feature <featureName> [flags]\n",
  "Flags:",
  "  --with-store      Include Pinia store",
  "  --with-i18n       Include locale files (en / fr)",
  "  --with-middleware Include route middleware",
  "  --with-layout     Include a feature layout",
  "  --root            Mount pages at the site root (/login) instead of /<name>",
  "  --no-page         Skip pages/index.vue",
  "  --no-component    Skip components/Empty.vue",
  "  --all             Enable all optional flags",
  "  -h, --help        Show this help",
]

if (wantsHelp) {
  usage.forEach((line) => console.info(line))
  process.exit(0)
}

if (!featureName) {
  console.error("Feature name not specified!")
  usage.forEach((line) => console.error(line))
  process.exit(1)
}

if (!/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(featureName)) {
  console.error(
    "Feature name must start with a letter and can only contain lowercase letters, numbers and single hyphens (-)!"
  )
  process.exit(1)
}

const featurePath = path.join(__dirname, "..", "..", "app", "features", featureName)

if (fs.existsSync(featurePath)) {
  console.error(`Feature folder already exists: ${featurePath}`)
  process.exit(1)
}

function capitalize(str) {
  return str
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join("")
}

const C = capitalize(featureName) // e.g. "TodoItem"

// ---------------------------------------------------------------------------
// File contents
// ---------------------------------------------------------------------------

const files = {}

// ── Manifest (always) ───────────────────────────────────────────────────────
const manifest = { name: featureName, enabled: true, dependencies: [] }
if (flags.root) manifest.routePrefix = "/"
files["feature.json"] = `${JSON.stringify(manifest, null, 2)}\n`

// ── Public API (always) ─────────────────────────────────────────────────────
files["index.ts"] = `// Public API of the "${featureName}" feature.
// Other features and app/ code may import ONLY from here (enforced by ESLint):
//   import type { ${C} } from '~/features/${featureName}'
// Composables, stores and components are auto-imported, so only list what must
// be imported explicitly: types, constants, …
export type { ${C} } from './types';
`

// ── Types (always) ──────────────────────────────────────────────────────────
files["types/index.ts"] = `// ${C} — Types
// Import explicitly: import type { ${C} } from '~/features/${featureName}/types'

export interface ${C} {
  id: string;
  createdAt: Date;
  updatedAt: Date;
}
`

// ── Composable (always) ─────────────────────────────────────────────────────
files[`composables/use${C}.ts`] = `import type { ${C} } from '../types';

// Auto-imported globally — no import needed in .vue files
export const use${C} = () => {
  const items = ref<${C}[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);

  const fetchItems = async () => {
    loading.value = true;
    error.value = null;

    try {
      // TODO: Implement fetch logic
      // items.value = await $fetch('/api/${featureName}');
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'An error occurred';
    } finally {
      loading.value = false;
    }
  };

  return { items, loading, error, fetchItems };
};
`

// ── Store (--with-store) ─────────────────────────────────────────────────────
if (flags.withStore) {
  files[`stores/${featureName}.store.ts`] = `import type { ${C} } from '../types';

// Auto-imported globally — no import needed in .vue files
export const use${C}Store = defineStore('${featureName}', () => {
  const items = ref<${C}[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);

  const fetchItems = async () => {
    loading.value = true;
    error.value = null;

    try {
      // TODO: Implement fetch logic
      // items.value = await $fetch('/api/${featureName}');
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'An error occurred';
    } finally {
      loading.value = false;
    }
  };

  return { items, loading, error, fetchItems };
});
`
}

// ── Middleware (--with-middleware) ──────────────────────────────────────────
if (flags.withMiddleware) {
  files["middleware/guard.ts"] = `// Registered as "${featureName}-guard".
// Use it on a page: definePageMeta({ middleware: '${featureName}-guard' })
// Name the file guard.global.ts to run it on every route instead.
export default defineNuxtRouteMiddleware((_to, _from) => {
  // return navigateTo('/') to redirect, or abortNavigation() to block
});
`
}

// ── Layout (--with-layout) ──────────────────────────────────────────────────
if (flags.withLayout) {
  files["layouts/default.vue"] = `<script setup lang="ts">
// Registered as "${featureName}-default".
// Use it on a page: definePageMeta({ layout: '${featureName}-default' })
</script>

<template>
  <div class="${featureName}-layout">
    <slot />
  </div>
</template>
`
}

// ── Component (--no-component to skip) ──────────────────────────────────────
if (flags.withComponent) {
  files["components/Empty.vue"] = `<script setup lang="ts">
// Auto-imported as <f-${featureName}-empty />
</script>

<template>
  <div class="${featureName}-empty">
    <slot>No ${featureName} items found.</slot>
  </div>
</template>

<style scoped>
.${featureName}-empty {
  padding: 2rem;
  text-align: center;
  color: var(--text-muted);
  font-size: 0.95rem;
}
</style>
`
}

// ── i18n locale files (--with-i18n) ─────────────────────────────────────────
if (flags.withI18n) {
  files["locales/fr.ts"] = `// Auto-namespaced as t('${featureName}.*') by feature-i18n hook
export default {
  '${featureName}': {
    name: '${C}',
  },
};
`

  files["locales/en.ts"] = `// Auto-namespaced as t('${featureName}.*') by feature-i18n hook
export default {
  '${featureName}': {
    name: '${C}',
  },
};
`
}

// ── Page (--no-page to skip) ─────────────────────────────────────────────────
// A root feature must not take "/" from app/pages/index.vue, so its first page is named after it.
const pageFile = flags.root ? `pages/${featureName}.vue` : "pages/index.vue"

if (flags.withPage) {
  const storeImport = flags.withStore
    ? `\n// Pinia store, auto-imported: const store = use${C}Store();`
    : ""

  const i18nSetup = flags.withI18n ? `\nconst { t } = useI18n();` : ""

  const titleLine = flags.withI18n ? `t('${featureName}.name')` : `'${C}'`

  files[pageFile] = `<script setup lang="ts">
const { items, loading, error, fetchItems } = use${C}();${storeImport}${i18nSetup}

onMounted(() => fetchItems());
</script>

<template>
  <div class="${featureName}-page">
    <h1>{{ ${titleLine} }}</h1>

    <div v-if="loading">Loading...</div>
    <div v-else-if="error">{{ error }}</div>
    <f-${featureName}-empty v-else-if="!items.length" />

    <div v-else class="list">
      <!-- TODO: render items -->
    </div>
  </div>
</template>

<style scoped>
.${featureName}-page {
  padding: 2rem;
}

.list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}
</style>
`
}

// ---------------------------------------------------------------------------
// Create directories and files
// ---------------------------------------------------------------------------

const dirs = ["components", "composables", "types", "pages"]
if (flags.withStore) dirs.push("stores")
if (flags.withI18n) dirs.push("locales")
if (flags.withMiddleware) dirs.push("middleware")
if (flags.withLayout) dirs.push("layouts")

try {
  for (const dir of dirs) {
    fs.mkdirSync(path.join(featurePath, dir), { recursive: true })
  }

  for (const [filePath, content] of Object.entries(files)) {
    const fullPath = path.join(featurePath, filePath)
    fs.mkdirSync(path.dirname(fullPath), { recursive: true })
    // Format with the project's own Prettier config, so a new feature passes `pnpm format:check`
    const options = await prettier.resolveConfig(fullPath)
    fs.writeFileSync(fullPath, await prettier.format(content, { ...options, filepath: fullPath }))
  }

  // ---------------------------------------------------------------------------
  // Success output
  // ---------------------------------------------------------------------------

  const created = Object.keys(files)

  console.info(`\n✓ Feature "${featureName}" created\n`)
  console.info("Structure:\n")
  console.info(`  app/features/${featureName}/`)
  created.forEach((f) => console.info(`    ${f}`))

  console.info("\nRoutes:")
  if (flags.withPage) {
    console.info(`  /${featureName}  →  ${pageFile}`)
  } else {
    console.info("  (no pages created)")
  }

  console.info("\nAuto-imports (no import statement needed):")
  console.info(`  use${C}()         composable`)
  if (flags.withStore) console.info(`  use${C}Store()    store`)
  if (flags.withComponent) console.info(`  <f-${featureName}-empty />  component`)
  if (flags.withI18n) console.info(`  t('${featureName}.*')       i18n keys`)
  if (flags.withMiddleware) console.info(`  middleware: '${featureName}-guard'`)
  if (flags.withLayout) console.info(`  layout: '${featureName}-default'`)

  console.info("\nExplicit import required:")
  console.info(`  import type { ${C} } from '~/features/${featureName}'  (public API: index.ts)`)
  console.info("")
} catch (err) {
  console.error("Error occurred:", err.message)
  process.exit(1)
}
