// Registered as "auth-guard": sends visitors who are not logged in to /login
// and brings them back afterwards.
//   definePageMeta({ middleware: "auth-guard" })
export default defineNuxtRouteMiddleware((to) => {
  if (!useAuthStore().isLoggedIn) {
    return navigateTo({ path: "/login", query: { redirect: to.fullPath } })
  }
})
