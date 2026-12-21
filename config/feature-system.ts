import { defineNuxtModule } from "@nuxt/kit"
import {
  featureBasedPagesHook,
  getEnabledFeatures,
  getFeatureComponentsWatchPaths,
  getFeatureI18nWatchPaths,
  getFeatureImportsWatchPaths,
  getFeatureLayoutsWatchPaths,
  getFeatureMiddlewareWatchPaths,
  getFeaturePagesWatchPaths,
  setupFeatureComponents,
  setupFeatureI18n,
  setupFeatureImports,
  setupFeatureLayouts,
  setupFeatureMiddleware,
} from "./hooks"

/**
 * Wires up the feature-based architecture: scans app/features/* and registers
 * pages, components, composables, stores, locales, middleware and layouts.
 *
 * Must come BEFORE "@nuxtjs/i18n" in nuxt.config.ts `modules` — it hooks into
 * i18n's registration. You normally never need to open this file.
 */
export default defineNuxtModule({
  meta: { name: "feature-system" },

  setup(_options, nuxt) {
    // Fail fast on a broken feature.json before any hook scans the features.
    getEnabledFeatures()

    setupFeatureI18n(nuxt)
    setupFeatureComponents(nuxt)
    setupFeatureImports(nuxt)
    setupFeatureMiddleware(nuxt)
    setupFeatureLayouts(nuxt)

    nuxt.hook("pages:extend", featureBasedPagesHook)

    nuxt.options.watch.push(
      ...getFeaturePagesWatchPaths(),
      ...getFeatureComponentsWatchPaths(),
      ...getFeatureImportsWatchPaths(),
      ...getFeatureI18nWatchPaths(),
      ...getFeatureMiddlewareWatchPaths(),
      ...getFeatureLayoutsWatchPaths()
    )
  },
})
