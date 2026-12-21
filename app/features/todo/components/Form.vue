<script setup lang="ts">
interface Emits {
  (e: "submit", title: string): void
}

const emit = defineEmits<Emits>()
const title = ref("")

const handleSubmit = () => {
  if (title.value.trim()) {
    emit("submit", title.value.trim())
    title.value = ""
  }
}
</script>

<template>
  <form class="todo-form" @submit.prevent="handleSubmit">
    <input v-model="title" type="text" :placeholder="$t('todo.inputPlaceholder')" class="input" />
    <button type="submit" class="submit-btn">{{ $t("todo.add") }}</button>
  </form>
</template>

<style scoped>
.todo-form {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 0.75rem;
}

.input {
  flex: 1;
  padding: 0.6rem 0.875rem;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
}

.input::placeholder {
  color: var(--text-muted);
}

.input:focus {
  outline: none;
  border-color: var(--accent);
}

.submit-btn {
  padding: 0.6rem 1.1rem;
  background: var(--accent);
  color: var(--accent-text);
  border: none;
  border-radius: var(--radius);
  font-weight: 500;
}

.submit-btn:hover {
  opacity: 0.9;
}
</style>
