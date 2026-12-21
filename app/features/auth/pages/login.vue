<script setup lang="ts">
definePageMeta({ middleware: "auth-guest", layout: "auth-centered" })

const { t } = useI18n()
const route = useRoute()
const auth = useAuthStore()

useSeoMeta({ title: () => t("auth.signIn") })

// Only follow in-app paths — never a full URL or "//host" from the query string.
const target = computed(() => {
  const redirect = route.query.redirect
  return typeof redirect === "string" && redirect.startsWith("/") && !redirect.startsWith("//")
    ? redirect
    : "/account"
})

const signIn = async (name: string) => {
  auth.login(name)
  await navigateTo(target.value)
}
</script>

<template>
  <div class="card">
    <h1>{{ $t("auth.signIn") }}</h1>
    <p class="muted">{{ $t("auth.demoHint") }}</p>
    <FAuthLoginForm @submit="signIn" />
  </div>
</template>

<style scoped>
.card {
  width: 100%;
  max-width: 380px;
  padding: 2rem;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
}

h1 {
  font-size: 1.5rem;
  margin-bottom: 0.25rem;
}

.muted {
  margin-bottom: 1.25rem;
  font-size: 0.9rem;
  color: var(--text-muted);
}
</style>
