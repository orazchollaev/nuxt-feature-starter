// Public API of the "auth" feature.
// Other features and app/ code may import ONLY from here (enforced by ESLint):
//   import type { User } from '~/features/auth'
// useAuthStore(), <FAuthLoginForm /> and the "auth-guard" / "auth-guest"
// middleware are registered automatically and need no import.
export type { User } from "./types/user.type"
