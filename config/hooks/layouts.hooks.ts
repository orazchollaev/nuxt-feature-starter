import { resolve } from "pathe"
import { existsSync, readdirSync, statSync } from "node:fs"
import type { Nuxt } from "nuxt/schema"
import { FEATURES_DIR, getEnabledFeatures } from "./features.hooks"

interface FeatureLayout {
  name: string
  file: string
}

function toKebab(str: string): string {
  return str
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replace(/[_\s]+/g, "-")
    .toLowerCase()
}

function scanFeatureLayouts(): FeatureLayout[] {
  const featuresDir = resolve(FEATURES_DIR)
  const found: FeatureLayout[] = []

  for (const feature of getEnabledFeatures(featuresDir)) {
    const dir = resolve(featuresDir, feature, "layouts")
    if (!existsSync(dir)) continue

    for (const entry of readdirSync(dir)) {
      const file = resolve(dir, entry)
      if (statSync(file).isDirectory() || !entry.endsWith(".vue")) continue

      found.push({ name: `${feature}-${toKebab(entry.replace(".vue", ""))}`, file })
    }
  }

  return found
}

export function getFeatureLayoutsWatchPaths(): string[] {
  return [`${resolve(FEATURES_DIR)}/*/layouts/*.vue`]
}

/**
 * Registers layouts from features/[name]/layouts/ with the feature name as
 * prefix:
 *
 *   features/admin/layouts/default.vue → "admin-default"
 *   features/admin/layouts/Wide.vue    → "admin-wide"
 *
 * Usage:
 *   definePageMeta({ layout: "admin-default" })
 */
export function setupFeatureLayouts(nuxt: Nuxt): void {
  nuxt.hook("app:resolve", (app) => {
    for (const layout of scanFeatureLayouts()) {
      if (app.layouts[layout.name]) {
        const message = `[feature-layouts] Duplicate layout "${layout.name}" — skipping ${layout.file}`
        if (nuxt.options.dev) console.warn(message)
        else throw new Error(message)
        continue
      }

      app.layouts[layout.name] = layout
    }
  })
}
