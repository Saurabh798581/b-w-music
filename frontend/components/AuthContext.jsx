import { createContext, useContext, useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import { post } from '../lib/api'

const AuthContext = createContext()

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [accessToken, setAccessToken] = useState(null)
  const router = useRouter()

  useEffect(() => {
    // load tokens from localStorage (simple approach)
    const token = localStorage.getItem('bw_access')
    if (token) setAccessToken(token)
  }, [])

  async function login({ email, password }) {
    const data = await post('/api/auth/login', { email, password })
    if (data.accessToken) {
      setAccessToken(data.accessToken)
      localStorage.setItem('bw_access', data.accessToken)
      localStorage.setItem('bw_refresh', data.refreshToken)
      // optionally fetch user info later
      return true
    }
    return false
  }

  async function signup({ email, password, display_name }) {
    const data = await post('/api/auth/signup', { email, password, display_name })
    return data
  }

  function logout() {
    setAccessToken(null)
    setUser(null)
    localStorage.removeItem('bw_access')
    localStorage.removeItem('bw_refresh')
    router.push('/')
  }

  return (
    <AuthContext.Provider value={{ user, accessToken, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
