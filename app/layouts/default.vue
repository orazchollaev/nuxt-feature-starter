<template>
  <div class="layout">
    <LayoutHeader />
    <slot />
    <LayoutFooter />
  </div>
</template>

<style>
.layout {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.layout > main {
  flex: 1;
  width: 100%;
}
</style>
