import { useEffect, useState } from 'react'
import Layout from '../components/Layout'

export default function Search() {
  const [q, setQ] = useState('')
  const [results, setResults] = useState([])

  useEffect(() => {
    let mounted = true
    async function fetchAll() {
      try {
        const res = await fetch((process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000') + '/api/songs')
        const data = await res.json()
        if (mounted) setResults(data.songs || [])
      } catch (e) {
        console.error(e)
      }
    }
    fetchAll()
    return () => { mounted = false }
  }, [])

  const filtered = results.filter(s => !q || s.title.toLowerCase().includes(q.toLowerCase()) || (s.artist_id || '').toLowerCase().includes(q.toLowerCase()))

  return (
    <Layout>
      <main className="min-h-screen bg-black text-white p-6">
        <h1 className="text-2xl font-semibold mb-4">Search</h1>
        <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search songs, artists, albums" className="w-full p-3 rounded bg-gray-900 border border-gray-800 mb-6" />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {filtered.map(s => (
            <div key={s.id} className="bg-gray-900 p-4 rounded">
              <div className="font-semibold">{s.title}</div>
              <div className="text-sm text-gray-400">Artist: {s.artist_id}</div>
              <div className="text-sm text-gray-400">Duration: {s.duration_seconds || '-'}</div>
            </div>
          ))}
        </div>
      </main>
    </Layout>
  )
}
