import type { User } from "../types/user.type"

// Demo only: any name "logs in" and is kept in a cookie. Swap the cookie for a
// real session or token from your backend — the rest of the feature stays as is.
export const useAuthStore = defineStore("auth", () => {
  const session = useCookie<User | null>("auth_user", {
    default: () => null,
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 7,
  })

  const user = computed(() => session.value)
  const isLoggedIn = computed(() => session.value !== null)

  const login = (name: string) => {
    session.value = { name: name.trim(), loginAt: new Date().toISOString() }
  }

  const logout = () => {
    session.value = null
  }

  return { user, isLoggedIn, login, logout }
})
