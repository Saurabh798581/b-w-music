import { useRouter } from 'next/router'
import { useEffect, useState } from 'react'
import Layout from '../../components/Layout'

export default function AlbumPage() {
  const router = useRouter()
  const { id } = router.query
  const [album, setAlbum] = useState(null)

  useEffect(() => {
    if (!id) return
    let mounted = true
    fetch((process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000') + `/api/albums/${id}`)
      .then(r => r.json())
      .then(d => { if (mounted) setAlbum(d.album) })
      .catch(e => console.error(e))
    return () => { mounted = false }
  }, [id])

  return (
    <Layout>
      <main className="min-h-screen bg-black text-white p-6">
        {!album ? <div>Loading...</div> : (
          <div>
            <h1 className="text-3xl font-bold">{album.title}</h1>
            <p className="text-gray-300 mt-4">Released: {album.release_date || 'Unknown'}</p>
            <section className="mt-8">
              <h2 className="text-xl font-semibold mb-3">Tracks</h2>
              <div className="space-y-2">
                {/* track listing would be added here */}
                <div className="bg-gray-900 p-3 rounded">Tracks will appear here</div>
              </div>
            </section>
          </div>
        )}
      </main>
    </Layout>
  )
}
