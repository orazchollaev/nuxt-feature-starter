<script setup lang="ts">
import type { NoteInput } from "../types/note.type"

interface Props {
  initial?: NoteInput
}
interface Emits {
  (e: "save", input: NoteInput): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const title = ref(props.initial?.title ?? "")
const body = ref(props.initial?.body ?? "")

const handleSubmit = () => {
  if (title.value.trim()) emit("save", { title: title.value.trim(), body: body.value })
}
</script>

<template>
  <form class="editor" @submit.prevent="handleSubmit">
    <input v-model="title" type="text" :placeholder="$t('notes.titlePlaceholder')" class="field" />
    <textarea v-model="body" rows="10" :placeholder="$t('notes.bodyPlaceholder')" class="field" />
    <div class="actions">
      <button type="submit" class="btn primary">{{ $t("notes.save") }}</button>
      <slot />
    </div>
  </form>
</template>

<style scoped>
.editor {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.field {
  padding: 0.6rem 0.875rem;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  resize: vertical;
}

.field:focus {
  outline: none;
  border-color: var(--accent);
}

.actions {
  display: flex;
  gap: 0.5rem;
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
</style>
