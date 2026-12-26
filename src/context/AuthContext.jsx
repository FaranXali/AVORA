import { createContext, useCallback, useEffect, useMemo, useState } from 'react'
import { authApi } from '../services/api'

export const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [isCheckingSession, setIsCheckingSession] = useState(true)
  const [sessionError, setSessionError] = useState(null)

  const refreshUser = useCallback(async () => {
    try {
      setSessionError(null)
      const res = await authApi.me()
      setUser(res?.data?.user || null)
    } catch (err) {
      setUser(null)
      if (err?.status !== 401) {
        setSessionError(err?.message || 'Unable to verify session.')
      }
    } finally {
      setIsCheckingSession(false)
    }
  }, [])

  useEffect(() => {
    let mounted = true
    authApi
      .me()
      .then((res) => {
        if (!mounted) return
        setUser(res?.data?.user || null)
        setSessionError(null)
      })
      .catch((err) => {
        if (!mounted) return
        setUser(null)
        if (err?.status !== 401) {
          setSessionError(err?.message || 'Unable to verify session.')
        }
      })
      .finally(() => {
        if (mounted) setIsCheckingSession(false)
      })

    return () => {
      mounted = false
    }
  }, [])

  const login = useCallback(async (credentials) => {
    const res = await authApi.login(credentials)
    const nextUser = res?.data?.user || null
    setUser(nextUser)
    setSessionError(null)
    return nextUser
  }, [])

  const register = useCallback(async (payload) => {
    const res = await authApi.register(payload)
    const nextUser = res?.data?.user || null
    setUser(nextUser)
    setSessionError(null)
    return nextUser
  }, [])

  const logout = useCallback(async () => {
    try {
      await authApi.logout()
    } finally {
      setUser(null)
    }
  }, [])

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isCheckingSession,
      sessionError,
      login,
      register,
      logout,
      refreshUser,
    }),
    [user, isCheckingSession, sessionError, login, register, logout, refreshUser]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
