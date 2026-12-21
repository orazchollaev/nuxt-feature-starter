<script setup lang="ts">
definePageMeta({ middleware: "auth-guard" })

const { t } = useI18n()
const auth = useAuthStore()

useSeoMeta({ title: () => t("auth.account") })

const signOut = async () => {
  auth.logout()
  await navigateTo("/login")
}
</script>

<template>
  <div v-if="auth.user" class="account">
    <h1>{{ $t("auth.welcome", { name: auth.user.name }) }}</h1>
    <p class="muted">{{ $t("auth.signedInSince", { date: auth.user.loginAt.slice(0, 10) }) }}</p>

    <div class="actions">
      <NuxtLink to="/notes" class="btn primary">{{ $t("auth.openNotes") }}</NuxtLink>
      <button class="btn" @click="signOut">{{ $t("auth.signOut") }}</button>
    </div>
  </div>
</template>

<style scoped>
.account {
  padding: 3rem 0;
}

h1 {
  font-size: 1.75rem;
}

.muted {
  margin-top: 0.25rem;
  color: var(--text-muted);
}

.actions {
  display: flex;
  gap: 0.5rem;
  margin-top: 1.5rem;
}

.btn {
  padding: 0.55rem 1.1rem;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  color: var(--text);
  font-weight: 500;
  text-decoration: none;
}

.btn.primary {
  background: var(--accent);
  border-color: var(--accent);
  color: var(--accent-text);
}
</style>
