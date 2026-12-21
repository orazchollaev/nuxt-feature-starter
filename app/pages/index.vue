<script setup lang="ts">
const { t } = useI18n()

const features = [
  { icon: "ph:folders", key: "featureBased" },
  { icon: "ph:puzzle-piece", key: "componentPrefix" },
  { icon: "ph:lightning", key: "hotReload" },
  { icon: "ph:shield-check", key: "typeSafe" },
  { icon: "ph:signpost", key: "autoRouting" },
  { icon: "ph:package", key: "autoImports" },
  { icon: "ph:translate", key: "i18n" },
]

watchEffect(() => {
  useSeoMeta({
    title: t("home.hero.title"),
    description: t("home.hero.description"),
  })
})
</script>

<template>
  <div class="page">
    <section class="hero">
      <h1>{{ $t("home.hero.title") }}</h1>
      <p>{{ $t("home.hero.subtitle") }}</p>
      <code class="cmd">npm run create:feature blog</code>
    </section>

    <section>
      <h2>{{ $t("home.features.title") }}</h2>
      <ul class="features">
        <li v-for="f in features" :key="f.key">
          <Icon :name="f.icon" size="20" class="icon" />
          <div>
            <strong>{{ $t(`home.features.${f.key}.title`) }}</strong>
            <span>{{ $t(`home.features.${f.key}.desc`) }}</span>
          </div>
        </li>
      </ul>
    </section>

    <section>
      <h2>{{ $t("home.structure.title") }}</h2>
      <p class="muted">{{ $t("home.structure.desc") }}</p>
      <pre><code>app/features/blog/
├── components/   → &lt;FBlogCard /&gt;
├── composables/  → useBlog()
├── stores/       → useBlogStore()
├── types/        → import type { Post }
├── pages/        → /blog, /blog/:slug
├── locales/      → t('blog.title')
├── middleware/   → "blog-auth"
├── layouts/      → "blog-default"
└── feature.json  → enable, disable, dependencies</code></pre>
    </section>

    <section>
      <h2>{{ $t("todo.appName") }}</h2>
      <p class="muted">{{ $t("home.quickStart.hint") }}</p>
      <FTodoBoard />
    </section>
  </div>
</template>

<style scoped>
.page {
  padding: 3rem 0 1rem;
  display: flex;
  flex-direction: column;
  gap: 3rem;
}

h1 {
  font-size: clamp(1.75rem, 5vw, 2.5rem);
  line-height: 1.2;
  letter-spacing: -0.02em;
  margin-bottom: 0.75rem;
}

h2 {
  font-size: 1.1rem;
  margin-bottom: 0.75rem;
}

.hero p,
.muted {
  color: var(--text-muted);
}

.muted {
  margin-bottom: 1rem;
}

.cmd {
  display: inline-block;
  margin-top: 1.25rem;
  padding: 0.5rem 0.9rem;
  font-family: var(--font-mono);
  font-size: 0.9rem;
  background: var(--accent-soft);
  color: var(--accent);
  border-radius: 8px;
}

.features {
  list-style: none;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 1rem 1.5rem;
}

.features li {
  display: flex;
  gap: 0.75rem;
  align-items: flex-start;
}

.features .icon {
  margin-top: 3px;
  color: var(--accent);
  flex-shrink: 0;
}

.features strong,
.features span {
  display: block;
}

.features span {
  font-size: 0.875rem;
  color: var(--text-muted);
}

pre {
  padding: 1rem 1.25rem;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  overflow-x: auto;
  font-family: var(--font-mono);
  font-size: 0.85rem;
  line-height: 1.8;
}
</style>
