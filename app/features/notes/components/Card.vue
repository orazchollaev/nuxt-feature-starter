<script setup lang="ts">
import type { Note } from "../types/note.type"

defineProps<{ note: Note }>()
</script>

<template>
  <NuxtLink :to="`/notes/${note.id}`" class="note-card">
    <strong>{{ note.title }}</strong>
    <p>{{ makeExcerpt(note.body) }}</p>
    <time :datetime="note.updatedAt">{{ note.updatedAt.slice(0, 10) }}</time>
  </NuxtLink>
</template>

<style scoped>
.note-card {
  display: block;
  padding: 0.875rem 1rem;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  color: var(--text);
  text-decoration: none;
}

.note-card:hover {
  border-color: var(--accent);
}

p {
  margin: 0.25rem 0 0.5rem;
  font-size: 0.9rem;
  color: var(--text-muted);
}

time {
  font-size: 0.8rem;
  color: var(--text-muted);
}
</style>
