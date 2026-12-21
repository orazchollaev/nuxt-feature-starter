<script setup lang="ts">
import type { NoteInput } from "../types/note.type"

definePageMeta({ middleware: "auth-guard" })

const { t } = useI18n()
const route = useRoute()
const store = useNotesStore()

const note = computed(() => store.get(String(route.params.id)))

useSeoMeta({ title: () => note.value?.title ?? t("notes.title") })
onMounted(store.load)

const save = async (input: NoteInput) => {
  if (!note.value) return
  store.update(note.value.id, input)
  await navigateTo("/notes")
}

const remove = async () => {
  if (!note.value) return
  store.remove(note.value.id)
  await navigateTo("/notes")
}
</script>

<template>
  <div class="page">
    <NuxtLink to="/notes" class="back">← {{ $t("notes.title") }}</NuxtLink>

    <template v-if="store.ready">
      <template v-if="note">
        <h1>{{ $t("notes.edit") }}</h1>
        <FNotesEditor :initial="note" @save="save">
          <button type="button" class="btn danger" @click="remove">{{ $t("notes.delete") }}</button>
        </FNotesEditor>
      </template>
      <p v-else class="muted">{{ $t("notes.notFound") }}</p>
    </template>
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

.muted {
  margin-top: 1.5rem;
  color: var(--text-muted);
}

.btn {
  padding: 0.55rem 1.1rem;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  font-weight: 500;
}

.btn.danger {
  margin-left: auto;
  color: var(--danger);
}
</style>
