export default defineNuxtConfig({
  compatibilityDate: "2025-07-15",
  devtools: { enabled: true },

  devServer: {
    port: 1010,
    host: "0.0.0.0",
  },

  modules: [
    // Feature auto-registration (pages, components, stores, locales, …).
    // Keep it before @nuxtjs/i18n. See config/feature-system.ts.
    "./config/feature-system",

    "@nuxtjs/i18n",
    "@nuxt/eslint",
    "@nuxtjs/color-mode",
    "@nuxt/icon",
    "@pinia/nuxt",
    "@vercel/analytics",

    // Opt-in SEO and PWA. Flip the flags in config/modules.ts.
    "./config/modules",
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
