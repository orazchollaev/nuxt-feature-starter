<script setup lang="ts">
import type { Todo } from "../types/todo.type"

interface Props {
  todo: Todo
}
interface Emits {
  (e: "toggle" | "delete"): void
}

defineProps<Props>()
defineEmits<Emits>()
</script>

<template>
  <div class="todo-item" :class="{ completed: todo.completed }">
    <input type="checkbox" :checked="todo.completed" class="checkbox" @change="$emit('toggle')" />
    <span class="title">{{ todo.title }}</span>
    <button class="delete-btn" @click="$emit('delete')">{{ $t("todo.delete") }}</button>
  </div>
</template>

<style scoped>
.todo-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.7rem 0.875rem;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
}

.checkbox {
  accent-color: var(--accent);
  width: 16px;
  height: 16px;
}

.title {
  flex: 1;
}

.todo-item.completed .title {
  text-decoration: line-through;
  color: var(--text-muted);
}

.delete-btn {
  background: none;
  border: none;
  font-size: 0.85rem;
  color: var(--text-muted);
}

.delete-btn:hover {
  color: var(--danger);
}
</style>
