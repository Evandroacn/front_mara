import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import type { SessionRole, User } from '@/types'
import { authService } from '@/services/authService'

interface AuthContextValue {
  /** `public` (deslogado), `bolsista` ou `admin` (Orientadora). */
  session: SessionRole
  user: User | null
  token: string | null
  isAuthenticated: boolean
  isAdmin: boolean
  login: (email: string, password: string) => Promise<User>
  logout: () => Promise<void>
  updateUser: (patch: Partial<User>) => void
  /** Apenas para desenvolvimento: alterna a sessão sem passar pelo login. */
  switchSession: (role: SessionRole) => void
}

const STORAGE_KEY = 'catalogo-ufc:dev-session'

const AuthContext = createContext<AuthContextValue | null>(null)

function sessionFromUser(user: User | null): SessionRole {
  if (!user) return 'public'
  return user.role === 'admin' ? 'admin' : 'bolsista'
}

function readInitialUser(): User | null {
  if (typeof window === 'undefined') return null
  const stored = window.localStorage.getItem(STORAGE_KEY) as SessionRole | null
  return stored === 'admin' || stored === 'bolsista' ? authService.getMockUserByRole(stored) : null
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(readInitialUser)
  const [token, setToken] = useState<string | null>(user ? 'dev-token' : null)

  const persist = (role: SessionRole) => {
    if (role === 'public') window.localStorage.removeItem(STORAGE_KEY)
    else window.localStorage.setItem(STORAGE_KEY, role)
  }

  const login = useCallback(async (email: string, password: string) => {
    const result = await authService.login(email, password)
    setUser(result.user)
    setToken(result.token)
    persist(sessionFromUser(result.user))
    return result.user
  }, [])

  const logout = useCallback(async () => {
    await authService.logout()
    setUser(null)
    setToken(null)
    persist('public')
  }, [])

  const updateUser = useCallback((patch: Partial<User>) => {
    setUser((current) => (current ? { ...current, ...patch } : current))
  }, [])

  const switchSession = useCallback((role: SessionRole) => {
    const next = role === 'public' ? null : authService.getMockUserByRole(role)
    setUser(next)
    setToken(next ? 'dev-token' : null)
    persist(role)
  }, [])

  const value = useMemo<AuthContextValue>(() => {
    const session = sessionFromUser(user)
    return {
      session,
      user,
      token,
      isAuthenticated: session !== 'public',
      isAdmin: session === 'admin',
      login,
      logout,
      updateUser,
      switchSession,
    }
  }, [user, token, login, logout, updateUser, switchSession])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth deve ser usado dentro de <AuthProvider>.')
  return context
}

export default AuthProvider
