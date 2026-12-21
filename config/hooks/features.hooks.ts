import { resolve } from "pathe"
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs"

export const FEATURES_DIR = "./app/features"
export const MANIFEST_FILE = "feature.json"

/**
 * Optional `feature.json` at the root of a feature folder:
 *
 *   {
 *     "name": "todo",          // must match the folder name
 *     "enabled": true,         // false → the feature is ignored by every hook
 *     "routePrefix": "/blog",  // where its pages are mounted (default "/<name>", "/" = site root)
 *     "dependencies": []       // other features that must be enabled
 *   }
 *
 * A feature without a manifest is enabled and has no dependencies.
 *
 * Features can also be switched off without touching files:
 *   NUXT_DISABLED_FEATURES=todo,blog pnpm dev
 */
export interface FeatureManifest {
  name: string
  enabled?: boolean
  dependencies?: string[]
  routePrefix?: string
}

function listFeatureDirs(featuresDir: string): string[] {
  if (!existsSync(featuresDir)) return []
  return readdirSync(featuresDir).filter((f) => statSync(resolve(featuresDir, f)).isDirectory())
}

function readManifest(featuresDir: string, feature: string): FeatureManifest | null {
  const file = resolve(featuresDir, feature, MANIFEST_FILE)
  if (!existsSync(file)) return null

  let manifest: FeatureManifest
  try {
    manifest = JSON.parse(readFileSync(file, "utf8"))
  } catch (error) {
    throw new Error(`[features] Invalid JSON in ${file}: ${(error as Error).message}`, {
      cause: error,
    })
  }

  if (manifest.name !== feature) {
    throw new Error(
      `[features] ${file}: "name" is "${manifest.name}" but the folder is "${feature}". They must match.`
    )
  }

  const prefix = manifest.routePrefix
  if (
    prefix !== undefined &&
    (typeof prefix !== "string" || (prefix !== "" && !prefix.startsWith("/")))
  ) {
    throw new Error(
      `[features] ${file}: "routePrefix" must be "" or a path starting with "/", got ${JSON.stringify(prefix)}.`
    )
  }

  return manifest
}

/**
 * Where a feature's pages are mounted. Defaults to "/<name>"; "" or "/" mounts
 * them at the site root (e.g. an `auth` feature serving /login).
 * Returns "" for the root, otherwise a path without a trailing slash.
 */
export function getFeatureRoutePrefix(
  feature: string,
  featuresDir: string = resolve(FEATURES_DIR)
): string {
  const prefix = readManifest(featuresDir, feature)?.routePrefix ?? `/${feature}`
  return prefix.replace(/\/+$/, "")
}

/**
 * Returns the names of all enabled features, after validating their manifests.
 * Throws when a manifest is invalid or an enabled feature depends on a feature
 * that is missing or disabled — better to fail at startup than at runtime.
 */
export function getEnabledFeatures(featuresDir: string = resolve(FEATURES_DIR)): string[] {
  const all = listFeatureDirs(featuresDir)
  const disabledByEnv = new Set(
    (process.env.NUXT_DISABLED_FEATURES ?? "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
  )

  const manifests = new Map<string, FeatureManifest | null>(
    all.map((feature) => [feature, readManifest(featuresDir, feature)])
  )

  const enabled = all.filter(
    (feature) => manifests.get(feature)?.enabled !== false && !disabledByEnv.has(feature)
  )

  for (const feature of enabled) {
    for (const dep of manifests.get(feature)?.dependencies ?? []) {
      if (!all.includes(dep)) {
        throw new Error(`[features] "${feature}" depends on "${dep}", which does not exist.`)
      }
      if (!enabled.includes(dep)) {
        throw new Error(`[features] "${feature}" depends on "${dep}", which is disabled.`)
      }
    }
  }

  return enabled
}
