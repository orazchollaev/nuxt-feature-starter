import { resolve } from "pathe"
import { existsSync, readdirSync, statSync } from "node:fs"
import type { Nuxt } from "nuxt/schema"
import { FEATURES_DIR, getEnabledFeatures } from "./features.hooks"

interface FeatureMiddleware {
  name: string
  path: string
  global: boolean
}

const EXTENSIONS = /\.(ts|js|mjs)$/

function toKebab(str: string): string {
  return str
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replace(/[_\s]+/g, "-")
    .toLowerCase()
}

function scanFeatureMiddleware(): FeatureMiddleware[] {
  const featuresDir = resolve(FEATURES_DIR)
  const found: FeatureMiddleware[] = []

  for (const feature of getEnabledFeatures(featuresDir)) {
    const dir = resolve(featuresDir, feature, "middleware")
    if (!existsSync(dir)) continue

    for (const entry of readdirSync(dir)) {
      const path = resolve(dir, entry)
      if (statSync(path).isDirectory() || !EXTENSIONS.test(entry)) continue

      const base = entry.replace(EXTENSIONS, "")
      const global = base.endsWith(".global")

      found.push({
        name: `${feature}-${toKebab(global ? base.slice(0, -".global".length) : base)}`,
        path,
        global,
      })
    }
  }

  return found
}

export function getFeatureMiddlewareWatchPaths(): string[] {
  return [`${resolve(FEATURES_DIR)}/*/middleware/*.{ts,js,mjs}`]
}

/**
 * Registers route middleware from features/[name]/middleware/ with the feature
 * name as prefix, so two features can both have a `guard` without clashing:
 *
 *   features/admin/middleware/auth.ts         → "admin-auth"
 *   features/admin/middleware/audit.global.ts → runs on every route
 *
 * Usage:
 *   definePageMeta({ middleware: "admin-auth" })
 */
export function setupFeatureMiddleware(nuxt: Nuxt): void {
  nuxt.hook("app:resolve", (app) => {
    for (const mw of scanFeatureMiddleware()) {
      if (app.middleware.some((m) => m.name === mw.name)) {
        const message = `[feature-middleware] Duplicate middleware "${mw.name}" — skipping ${mw.path}`
        if (nuxt.options.dev) console.warn(message)
        else throw new Error(message)
        continue
      }

      app.middleware.push(mw)
    }
  })
}
