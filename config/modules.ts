/**
 * Optional building blocks. Everything here is OFF by default — flip a flag to
 * `true` and restart the dev server. Unused? Leave it off, or remove the
 * package (`pnpm remove @nuxtjs/seo`) together with its block below.
 */

// ── SEO ─────────────────────────────────────────────────────────────────────
// @nuxtjs/seo: sitemap.xml, robots.txt, OG images, schema.org and canonical
// URLs. Per-page titles and descriptions already work via useSeoMeta().
// NOTE: the module generates robots.txt and moves your public/robots.txt to
// public/_robots.txt on the first run (its rules are kept).
const seo = {
  enabled: false,
  site: {
    url: "https://example.com", // ← your production URL
    name: "Nuxt Feature Starter",
    description: "Scalable Nuxt architecture with feature-based structure.",
    defaultLocale: "en",
  },
}

// ── PWA ─────────────────────────────────────────────────────────────────────
// @vite-pwa/nuxt: web manifest + service worker, makes the app installable
// and available offline. Replace the icons in public/ with your own.
const pwa = {
  enabled: false,
  manifest: {
    name: "Nuxt Feature Starter",
    short_name: "Feature Starter",
    description: "Scalable Nuxt architecture with feature-based structure.",
    theme_color: "#c2410c",
    background_color: "#f8f3e6",
    display: "standalone",
    icons: [
      { src: "pwa-192x192.png", sizes: "192x192", type: "image/png" },
      { src: "pwa-512x512.png", sizes: "512x512", type: "image/png" },
      { src: "pwa-512x512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  },
}

/**
 * Returns the modules and config of every enabled option. Config is returned
 * untyped on purpose: keys such as `site` or `pwa` only exist in Nuxt's types
 * while their module is installed.
 */
export function getOptionalModules(): { modules: string[]; config: Record<string, unknown> } {
  const modules: string[] = []
  const config: Record<string, unknown> = {}

  if (seo.enabled) {
    modules.push("@nuxtjs/seo")
    config.site = seo.site
    // OG images need a renderer: `npx nuxt-og-image enable takumi`, then remove this line.
    config.ogImage = { enabled: false }
  }

  if (pwa.enabled) {
    modules.push("@vite-pwa/nuxt")
    config.pwa = {
      registerType: "autoUpdate",
      manifest: pwa.manifest,
      generateSW: { navigateFallback: "/" },
      client: { installPrompt: true },
      devOptions: { enabled: false },
    }
    // The module only injects the manifest link via <NuxtPwaManifest />, a component that
    // exists only while PWA is on — so it is added here instead of in app.vue.
    config.app = {
      head: {
        link: [{ rel: "manifest", href: "/manifest.webmanifest" }],
        meta: [{ name: "theme-color", content: pwa.manifest.theme_color }],
      },
    }
  }

  return { modules, config }
}
