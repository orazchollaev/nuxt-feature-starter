import { resolve } from "pathe"
import { existsSync, readdirSync, statSync } from "node:fs"
import type { Nuxt, NuxtPage } from "nuxt/schema"
import { FEATURES_DIR, getEnabledFeatures, getFeatureRoutePrefix } from "./features.hooks"

// ---------------------------------------------------------------------------
// File name → route
//
//   pages/index.vue            →  <prefix>
//   pages/products/index.vue   →  <prefix>/products
//   pages/products/[id].vue    →  <prefix>/products/:id
//   pages/docs/[...slug].vue   →  <prefix>/docs/:slug(.*)*
//   pages/[[page]].vue         →  <prefix>/:page?
//
// A page next to a folder of the same name becomes a layout route whose
// children render inside its <NuxtPage />, exactly like Nuxt's own pages/:
//
//   pages/settings.vue + pages/settings/profile.vue  →  /settings, /settings/profile
// ---------------------------------------------------------------------------

function toSegment(name: string): string {
  if (name === "index") return ""
  return name
    .replace(/\[\[\.\.\.(\w+)\]\]/g, ":$1(.*)*")
    .replace(/\[\.\.\.(\w+)\]/g, ":$1(.*)*")
    .replace(/\[\[(\w+)\]\]/g, ":$1?")
    .replace(/\[(\w+)\]/g, ":$1")
}

function toNamePart(name: string): string {
  return name === "index" ? "" : name.replace(/\[+(?:\.\.\.)?(\w+)\]+/g, "$1")
}

const join = (...parts: string[]) => parts.filter(Boolean).join("/")

/**
 * Scans one pages directory. Returned paths are relative to `dir`'s route
 * (no leading slash); the caller anchors the top level to the feature prefix.
 */
function scanDir(
  dir: string,
  feature: string,
  nameParts: string[],
  pathPrefix: string = ""
): NuxtPage[] {
  const entries = readdirSync(dir).sort()
  const files = entries.filter((e) => e.endsWith(".vue") && statSync(resolve(dir, e)).isFile())
  const dirs = entries.filter((e) => statSync(resolve(dir, e)).isDirectory())
  const fileBases = new Set(files.map((f) => f.slice(0, -".vue".length)))
  const pages: NuxtPage[] = []

  for (const file of files) {
    const base = file.slice(0, -".vue".length)
    const parts = [...nameParts, toNamePart(base)].filter(Boolean)

    const page: NuxtPage = {
      name: [feature, ...(parts.length ? parts : ["index"])].join("-"),
      path: join(pathPrefix, toSegment(base)),
      file: resolve(dir, file),
    }

    // pages/settings.vue + pages/settings/ → nested routes
    if (base !== "index" && dirs.includes(base)) {
      page.children = scanDir(resolve(dir, base), feature, parts)
      // The index child takes the parent's name; two routes must not share one.
      if (page.children.some((child) => child.path === "")) delete page.name
    }

    pages.push(page)
  }

  // Folders without a sibling page file are plain path prefixes.
  for (const folder of dirs) {
    if (fileBases.has(folder)) continue
    pages.push(
      ...scanDir(
        resolve(dir, folder),
        feature,
        [...nameParts, toNamePart(folder)].filter(Boolean),
        join(pathPrefix, toSegment(folder))
      )
    )
  }

  return pages
}

function scanFeaturePages(): NuxtPage[] {
  const featuresDir = resolve(FEATURES_DIR)
  const pages: NuxtPage[] = []

  for (const feature of getEnabledFeatures(featuresDir)) {
    const pagesDir = resolve(featuresDir, feature, "pages")
    if (!existsSync(pagesDir)) continue

    const prefix = getFeatureRoutePrefix(feature, featuresDir)

    for (const page of scanDir(pagesDir, feature, [])) {
      pages.push({ ...page, path: `${prefix}${page.path ? `/${page.path}` : ""}` || "/" })
    }
  }

  return pages
}

// ---------------------------------------------------------------------------
// Conflicts
// ---------------------------------------------------------------------------

const normalize = (path: string) => (path.length > 1 ? path.replace(/\/+$/, "") : path) || "/"

/** Maps every routable URL pattern of a page tree to the file serving it. */
function collectRoutes(pages: NuxtPage[], base: string, into: Map<string, string>): void {
  for (const page of pages) {
    const full = normalize(page.path.startsWith("/") ? page.path : join(base, page.path))

    if (page.children?.length) {
      collectRoutes(page.children, full === "/" ? "" : full, into)
    } else if (!into.has(full)) {
      into.set(full, page.file ?? page.name ?? full)
    }
  }
}

// ---------------------------------------------------------------------------
// Setup
// ---------------------------------------------------------------------------

/**
 * Adds every enabled feature's pages to the router. A feature mounts under
 * "/<name>" unless its feature.json sets another `routePrefix` ("/" for the
 * site root). Two pages claiming the same URL fail the build (warn in dev).
 */
export function setupFeaturePages(nuxt: Nuxt): void {
  nuxt.hook("pages:extend", (pages) => {
    const claimed = new Map<string, string>()
    collectRoutes(pages, "", claimed)

    for (const page of scanFeaturePages()) {
      const routes = new Map<string, string>()
      collectRoutes([page], "", routes)

      const clash = [...routes].find(([path]) => claimed.has(path))
      if (clash) {
        const [path, file] = clash
        const message =
          `[feature-pages] Route "${path}" is already served by ${claimed.get(path)}.\n` +
          `  Skipping: ${file}`

        if (nuxt.options.dev) console.warn(message)
        else throw new Error(message)
        continue
      }

      routes.forEach((file, path) => claimed.set(path, file))
      pages.push(page)
    }
  })
}

export function getFeaturePagesWatchPaths(): string[] {
  return [`${resolve(FEATURES_DIR)}/*/pages/**/*.vue`]
}
