<template>
  <footer class="footer">
    <p>
      {{ $t("layout.footer.builtWith") }}
      <span class="heart">♥</span>
      OrazChollaev
    </p>
  </footer>
</template>

<style scoped>
.footer {
  padding: 2rem 1.5rem;
  text-align: center;
  font-size: 0.875rem;
  color: var(--text-muted);
}

.heart {
  color: var(--danger);
}
</style>
