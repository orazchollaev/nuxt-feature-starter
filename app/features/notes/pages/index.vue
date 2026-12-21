<script setup lang="ts">
import type { User } from "~/features/auth"

definePageMeta({ middleware: "auth-guard" })

const { t } = useI18n()
const store = useNotesStore()
const auth = useAuthStore()

// Types of another feature come through its public index.ts.
const user = computed<User | null>(() => auth.user)

useSeoMeta({ title: () => t("notes.title") })
onMounted(store.load)
</script>

<template>
  <div class="page">
    <header>
      <div>
        <h1>{{ $t("notes.title") }}</h1>
        <p v-if="user" class="muted">{{ $t("notes.ownedBy", { name: user.name }) }}</p>
      </div>
      <NuxtLink to="/notes/new" class="btn primary">{{ $t("notes.new") }}</NuxtLink>
    </header>

    <template v-if="store.ready">
      <div v-if="store.sorted.length" class="list">
        <FNotesCard v-for="note in store.sorted" :key="note.id" :note="note" />
      </div>
      <p v-else class="empty">{{ $t("notes.empty") }}</p>
    </template>
  </div>
</template>

<style scoped>
.page {
  padding: 2.5rem 0;
}

header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

h1 {
  font-size: 1.75rem;
}

.muted {
  color: var(--text-muted);
  font-size: 0.9rem;
}

.list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.empty {
  padding: 1.5rem 1rem;
  text-align: center;
  color: var(--text-muted);
  border: 1px dashed var(--border);
  border-radius: var(--radius);
}

.btn {
  padding: 0.55rem 1.1rem;
  border-radius: var(--radius);
  font-weight: 500;
  text-decoration: none;
  white-space: nowrap;
}

.btn.primary {
  background: var(--accent);
  color: var(--accent-text);
}
</style>
