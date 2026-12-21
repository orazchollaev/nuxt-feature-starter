<script setup lang="ts">
import type { TodoFilterItem } from "../types/todo.type"

const store = useTodoStore()

const filters: TodoFilterItem[] = [
  { id: "all", text: () => $t("todo.all") },
  { id: "active", text: () => $t("todo.active") },
  { id: "completed", text: () => $t("todo.completed") },
]
</script>

<template>
  <div class="board">
    <FTodoForm @submit="store.addTodo" />

    <div class="filters">
      <button
        v-for="f in filters"
        :key="f.id"
        :class="{ active: store.filter === f.id }"
        class="filter"
        @click="store.setFilter(f.id)"
      >
        {{ f.text() }}
      </button>
    </div>

    <FTodoList :todos="store.todos" @toggle="store.toggleTodo" @delete="store.deleteTodo" />

    <p v-if="store.todos.length > 0" class="stats">
      {{ store.activeCount }} {{ $t("todo.active") }} · {{ store.completedCount }}
      {{ $t("todo.completed") }}
    </p>
  </div>
</template>

<style scoped>
.filters {
  display: flex;
  gap: 0.25rem;
  margin-bottom: 0.75rem;
}

.filter {
  padding: 0.25rem 0.75rem;
  font-size: 0.85rem;
  background: none;
  border: 1px solid transparent;
  border-radius: 999px;
  color: var(--text-muted);
}

.filter:hover {
  color: var(--text);
}

.filter.active {
  background: var(--accent-soft);
  color: var(--accent);
}

.stats {
  margin-top: 0.75rem;
  font-size: 0.85rem;
  color: var(--text-muted);
}
</style>
