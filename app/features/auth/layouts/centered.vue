<template>
  <div class="auth-layout">
    <LayoutHeader />
    <slot />
  </div>
</template>

<style scoped>
.auth-layout {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

/* Registered as "auth-centered": the page sits in the middle of the screen. */
.auth-layout > :deep(main) {
  flex: 1;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
