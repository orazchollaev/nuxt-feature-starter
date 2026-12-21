// Registered as "auth-guest": keeps logged-in users off the login page.
//   definePageMeta({ middleware: "auth-guest" })
export default defineNuxtRouteMiddleware(() => {
  if (useAuthStore().isLoggedIn) return navigateTo("/account")
})
