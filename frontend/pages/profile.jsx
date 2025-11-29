import Layout from '../components/Layout'
import { useEffect, useState } from 'react'

export default function Profile(){
  const [user, setUser] = useState(null)

  useEffect(()=>{
    // Placeholder: in future fetch /api/me
    setUser({ display_name: 'Tester', email: 'test@example.com' })
  },[])

  return (
    <Layout>
      <main className="min-h-screen bg-black text-white p-6">
        <h1 className="text-2xl font-bold">Profile</h1>
        {!user ? <div>Loading...</div> : (
          <div className="mt-4 bg-gray-900 p-6 rounded">
            <div className="font-semibold">{user.display_name}</div>
            <div className="text-sm text-gray-400">{user.email}</div>
          </div>
        )}
      </main>
    </Layout>
  )
}
