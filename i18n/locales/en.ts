export default defineI18nLocale(() => ({
  home: {
    hero: {
      title: "Nuxt 4 Feature-Based Starter",
      subtitle:
        "Scalable architecture with feature-based structure, auto routing, and per-feature i18n.",
      description: "Scalable Nuxt 4 architecture with feature-based structure and auto routing",
    },

    features: {
      title: "Features",
      featureBased: {
        title: "Feature-Based",
        desc: "Organize code by business domain, not file type",
      },
      componentPrefix: {
        title: "Component Prefix",
        desc: "Feature components auto-imported with prefix",
      },
      hotReload: {
        title: "Hot Reload",
        desc: "Add pages and components without restart",
      },
      typeSafe: {
        title: "Type-Safe",
        desc: "Full TypeScript support out of the box",
      },
      autoRouting: {
        title: "Auto Routing",
        desc: "Pages inside features become routes automatically",
      },
      autoImports: {
        title: "Auto Imports",
        desc: "Composables, stores and utils available globally",
      },
      i18n: {
        title: "i18n",
        desc: "Per-feature locale files, auto-namespaced by feature name",
      },
    },

    examples: {
      title: "Examples",
      desc: "Two more features to read and copy from.",
      notes: {
        title: "Notes",
        desc: "Nested and dynamic routes, a persisted store, utils. Depends on auth.",
      },
      auth: {
        title: "Auth",
        desc: "Routes at the site root, route middleware and its own layout.",
      },
    },

    quickStart: {
      title: "Quick Start",
      hint: "Creates a feature with components, stores, pages and routes.",
    },

    structure: {
      title: "Structure",
      desc: "All features live under app/features/. Each one is a self-contained module.",
    },

    usage: {
      title: "Usage",
      components: "Components — auto-imported with feature prefix",
      composables: "Composables & stores — available globally, no import needed",
      i18n: "i18n — feature-namespaced keys, no config needed",
      types: "Types — explicit import for clarity",
    },
  },

  layout: {
    footer: {
      builtWith: "Built with",
      architecture: "Feature-Based Architecture",
    },
  },

  error: {
    notFound: "Page Not Found",
    notFoundDesc:
      "Sorry, the page you're looking for doesn't exist. It might have been moved or deleted.",
    error: "Something Went Wrong",
    errorDesc:
      "An unexpected error occurred while rendering this page. Try again, or head back home.",
    backHome: "Back to Home",
    goBack: "Go Back",
    contactSupport: "Contact support",
    needHelp: "Need help?",
  },
}))
