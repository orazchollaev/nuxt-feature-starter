<script setup lang="ts">
interface Emits {
  (e: "submit", name: string): void
}

const emit = defineEmits<Emits>()
const name = ref("")

const handleSubmit = () => {
  if (name.value.trim()) emit("submit", name.value)
}
</script>

<template>
  <form class="login-form" @submit.prevent="handleSubmit">
    <label for="auth-name">{{ $t("auth.name") }}</label>
    <input
      id="auth-name"
      v-model="name"
      type="text"
      autocomplete="username"
      :placeholder="$t('auth.namePlaceholder')"
      class="input"
    />
    <button type="submit" class="submit">{{ $t("auth.signIn") }}</button>
  </form>
</template>

<style scoped>
.login-form {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

label {
  font-size: 0.875rem;
  font-weight: 500;
}

.input {
  padding: 0.6rem 0.875rem;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
}

.input:focus {
  outline: none;
  border-color: var(--accent);
}

.submit {
  margin-top: 0.5rem;
  padding: 0.6rem 1.1rem;
  background: var(--accent);
  color: var(--accent-text);
  border: none;
  border-radius: var(--radius);
  font-weight: 500;
}

.submit:hover {
  opacity: 0.9;
}
</style>
