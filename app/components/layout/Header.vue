<script setup lang="ts">
const { locale, locales, setLocale } = useI18n()
const colorMode = useColorMode()

const toggleLocale = async () => {
  const available = locales.value.map((l) => (typeof l === "string" ? l : l.code))
  const next = available.find((l) => l !== locale.value)
  if (next) await setLocale(next)
}

const toggleColorMode = () => {
  colorMode.preference = colorMode.value === "dark" ? "light" : "dark"
}
</script>

<template>
  <header class="header">
    <div class="inner">
      <NuxtLink to="/" class="brand">Nuxt Feature Starter</NuxtLink>

      <div class="controls">
        <a
          class="btn"
          href="https://github.com/orazchollaev/nuxt-feature-starter"
          target="_blank"
          rel="noopener"
          title="GitHub"
        >
          <Icon name="ph:github-logo" size="16" />
        </a>
        <button
          class="btn"
          :title="colorMode.value === 'dark' ? 'Light mode' : 'Dark mode'"
          @click="toggleColorMode"
        >
          <Icon v-if="colorMode.value === 'dark'" name="ph:moon" size="16" />
          <Icon v-else name="ph:sun" size="16" />
        </button>
        <button class="btn" @click="toggleLocale">{{ locale.toUpperCase() }}</button>
      </div>
    </div>
  </header>
</template>

<style scoped>
.header {
  border-bottom: 1px solid var(--border);
}

.inner {
  max-width: 720px;
  margin: 0 auto;
  padding: 1rem 1.5rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.brand {
  font-weight: 600;
  color: var(--text);
  text-decoration: none;
}

.controls {
  display: flex;
  gap: 0.5rem;
}

.btn {
  min-width: 34px;
  height: 34px;
  padding: 0 0.6rem;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.8rem;
  font-weight: 500;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 8px;
}

a.btn {
  color: var(--text);
  text-decoration: none;
}

.btn:hover {
  border-color: var(--accent);
}
</style>
