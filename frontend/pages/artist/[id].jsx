import { useRouter } from 'next/router'
import { useEffect, useState } from 'react'
import Layout from '../../components/Layout'

export default function ArtistPage() {
  const router = useRouter()
  const { id } = router.query
  const [artist, setArtist] = useState(null)

  useEffect(() => {
    if (!id) return
    let mounted = true
    fetch((process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000') + `/api/artists/${id}`)
      .then(r => r.json())
      .then(d => { if (mounted) setArtist(d.artist) })
      .catch(e => console.error(e))
    return () => { mounted = false }
  }, [id])

  return (
    <Layout>
      <main className="min-h-screen bg-black text-white p-6">
        {!artist ? <div>Loading...</div> : (
          <div>
            <h1 className="text-3xl font-bold">{artist.name}</h1>
            <p className="text-gray-300 mt-4">{artist.bio || 'No bio available.'}</p>
            <section className="mt-8">
              <h2 className="text-xl font-semibold mb-3">Albums</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {/* albums would be fetched from albums endpoint filtered by artist; placeholder for now */}
                <div className="bg-gray-900 p-4 rounded">Album placeholder</div>
              </div>
            </section>
          </div>
        )}
      </main>
    </Layout>
  )
}
