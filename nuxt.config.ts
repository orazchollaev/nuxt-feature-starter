import {
  featureBasedPagesHook,
  getFeaturePagesWatchPaths,
  getFeatureComponentsWatchPaths,
  getFeatureImportsWatchPaths,
  setupFeatureComponents,
  setupFeatureImports,
  setupFeatureI18n,
  getFeatureI18nWatchPaths,
  setupFeatureMiddleware,
  getFeatureMiddlewareWatchPaths,
  setupFeatureLayouts,
  getFeatureLayoutsWatchPaths,
  getEnabledFeatures,
} from "./config/hooks/index"
import { getOptionalModules } from "./config/modules"

// Fail fast on a broken feature.json before any hook scans the features.
getEnabledFeatures()

const optional = getOptionalModules()

export default defineNuxtConfig({
  ...optional.config,

  compatibilityDate: "2025-07-15",
  devtools: { enabled: true },

  devServer: {
    port: 1010,
    host: "0.0.0.0",
  },

  modules: [
    function featureI18nModule(_options, nuxt) {
      setupFeatureI18n(nuxt)
    },

    function featureComponentsModule(_options, nuxt) {
      setupFeatureComponents(nuxt)
    },

    function featureImportsModule(_options, nuxt) {
      setupFeatureImports(nuxt)
    },

    function featureMiddlewareModule(_options, nuxt) {
      setupFeatureMiddleware(nuxt)
    },

    function featureLayoutsModule(_options, nuxt) {
      setupFeatureLayouts(nuxt)
    },

    "@nuxtjs/i18n",
    "@nuxt/eslint",
    "@nuxtjs/color-mode",
    "@nuxt/icon",
    "@pinia/nuxt",
    "@vercel/analytics",

    // Opt-in via config/modules.ts
    ...optional.modules,
  ],

  icon: {
    // Bundled locally via @iconify-json/ph — no runtime calls to the Iconify API.
    serverBundle: {
      collections: ["ph"],
    },
  },

  i18n: {
    defaultLocale: "en",
    strategy: "no_prefix",

    locales: [
      { file: "en.ts", code: "en", language: "en-US", name: "English" },
      { file: "fr.ts", code: "fr", language: "fr-FR", name: "French" },
    ],

    langDir: "locales",

    detectBrowserLanguage: {
      useCookie: true,
      cookieKey: "i18n_locale",
      redirectOn: "root",
      fallbackLocale: "en",
    },

    vueI18n: "i18n.config.ts",
  },

  css: ["~/assets/index.css"],

  watch: [
    ...getFeaturePagesWatchPaths(),
    ...getFeatureComponentsWatchPaths(),
    ...getFeatureImportsWatchPaths(),
    ...getFeatureI18nWatchPaths(),
    ...getFeatureMiddlewareWatchPaths(),
    ...getFeatureLayoutsWatchPaths(),
  ],

  hooks: {
    "pages:extend": featureBasedPagesHook,
  },

  colorMode: {
    classSuffix: "",
    preference: "dark",
    fallback: "dark",
  },

  nitro: {
    externals: {
      inline: [/[\\/]node_modules[\\/]nuxt[\\/]dist[\\/]/],
    },
  },
})
