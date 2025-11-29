import { useState } from 'react'
import { useRouter } from 'next/router'
import { useAuth } from '../components/AuthContext'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const { login } = useAuth()
  const router = useRouter()

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)
    try {
      await login({ email, password })
      router.push('/')
    } catch (err) {
      setError(err.data?.error || 'Login failed')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-black text-white">
      <form onSubmit={handleSubmit} className="bg-gray-900 p-8 rounded-lg w-full max-w-md">
        <h2 className="text-2xl font-bold mb-4">Sign in</h2>
        {error && <div className="mb-3 text-red-400">{error}</div>}
        <label className="block mb-2">
          <span className="text-sm text-gray-300">Email</span>
          <input type="email" value={email} onChange={e => setEmail(e.target.value)} required className="mt-1 block w-full rounded bg-gray-800 border border-gray-700 p-2" />
        </label>
        <label className="block mb-4">
          <span className="text-sm text-gray-300">Password</span>
          <input type="password" value={password} onChange={e => setPassword(e.target.value)} required className="mt-1 block w-full rounded bg-gray-800 border border-gray-700 p-2" />
        </label>
        <button className="w-full bg-gradient-to-r from-[#00D4FF] to-[#7B61FF] text-black font-semibold py-2 rounded">Sign in</button>
        <div className="mt-4 text-sm text-gray-400">Don't have an account? <a href="/signup" className="text-white underline">Sign up</a></div>
      </form>
    </div>
  )
}
