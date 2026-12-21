<script setup lang="ts">
import type { NuxtError } from "#app"

const props = defineProps<{ error: NuxtError }>()

const { t } = useI18n()
const router = useRouter()

const statusCode = computed(() => props.error?.status ?? props.error?.statusCode ?? 500)
const isNotFound = computed(() => statusCode.value === 404)

// Error messages can carry internals, so only surface them during development.
const devMessage = computed(() => (import.meta.dev ? props.error?.message : null))

const title = computed(() => (isNotFound.value ? t("error.notFound") : t("error.error")))
const description = computed(() =>
  isNotFound.value ? t("error.notFoundDesc") : t("error.errorDesc")
)

// Router history keeps the previous entry, so we can redirect there instead of
// calling router.back() — the error page has to be cleared before navigating.
const previousPath = computed(() => {
  const back = router.options.history.state?.back
  return typeof back === "string" && back !== router.currentRoute.value.fullPath ? back : null
})

const goHome = () => clearError({ redirect: "/" })
const goBack = () => clearError({ redirect: previousPath.value ?? "/" })

watchEffect(() => {
  useSeoMeta({
    title: `${statusCode.value} — ${title.value}`,
    description: description.value,
  })
})
</script>

<template>
  <NuxtLayout>
    <main>
      <div class="error-page">
        <p class="code">{{ statusCode }}</p>
        <h1>{{ title }}</h1>
        <p class="desc">{{ description }}</p>

        <pre v-if="devMessage"><code>{{ devMessage }}</code></pre>

        <div class="actions">
          <button class="btn primary" @click="goHome">{{ $t("error.backHome") }}</button>
          <button v-if="previousPath" class="btn" @click="goBack">{{ $t("error.goBack") }}</button>
        </div>

        <p class="help">
          {{ $t("error.needHelp") }}
          <NuxtLink
            to="https://github.com/orazchollaev/nuxt-feature-starter/issues"
            target="_blank"
          >
            {{ $t("error.contactSupport") }}
          </NuxtLink>
        </p>
      </div>
    </main>
  </NuxtLayout>
</template>

<style scoped>
.error-page {
  padding: 5rem 0;
  text-align: center;
}

.code {
  font-size: clamp(4rem, 18vw, 7rem);
  font-weight: 700;
  line-height: 1;
  color: var(--accent);
}

h1 {
  margin: 1rem 0 0.5rem;
  font-size: 1.5rem;
}

.desc,
.help {
  color: var(--text-muted);
}

.desc {
  max-width: 420px;
  margin: 0 auto;
}

pre {
  margin: 1.5rem auto 0;
  padding: 0.75rem 1rem;
  max-width: 100%;
  text-align: left;
  font-size: 0.8rem;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  overflow-x: auto;
  white-space: pre-wrap;
}

.actions {
  display: flex;
  justify-content: center;
  gap: 0.5rem;
  margin: 1.75rem 0 1.5rem;
}

.btn {
  padding: 0.55rem 1.1rem;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  font-weight: 500;
}

.btn.primary {
  background: var(--accent);
  border-color: var(--accent);
  color: var(--accent-text);
}

.help {
  font-size: 0.875rem;
}

.help a {
  color: var(--accent);
}
</style>
