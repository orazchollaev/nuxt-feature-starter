<script setup lang="ts">
import type { NoteInput } from "../types/note.type"

definePageMeta({ middleware: "auth-guard" })

const { t } = useI18n()
const store = useNotesStore()

useSeoMeta({ title: () => t("notes.new") })
onMounted(store.load)

const save = async (input: NoteInput) => {
  store.add(input)
  await navigateTo("/notes")
}
</script>

<template>
  <div class="page">
    <NuxtLink to="/notes" class="back">← {{ $t("notes.title") }}</NuxtLink>
    <h1>{{ $t("notes.new") }}</h1>
    <FNotesEditor v-if="store.ready" @save="save" />
  </div>
</template>

<style scoped>
.page {
  padding: 2.5rem 0;
}

.back {
  font-size: 0.9rem;
  color: var(--text-muted);
  text-decoration: none;
}

h1 {
  margin: 0.5rem 0 1.5rem;
  font-size: 1.75rem;
}
</style>
