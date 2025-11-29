import { useRouter } from 'next/router'
import { useEffect, useState } from 'react'
import Layout from '../../components/Layout'
import { usePlayer } from '../../components/PlayerContext'

export default function PlaylistPage(){
  const router = useRouter()
  const { id } = router.query
  const [playlist, setPlaylist] = useState(null)
  const [items, setItems] = useState([])
  const { playTrackList } = usePlayer()

  useEffect(()=>{
    if(!id) return
    let mounted = true
    fetch((process.env.NEXT_PUBLIC_API_URL||'http://localhost:4000')+`/api/playlists/${id}`)
      .then(r=>r.json())
      .then(d=>{ if(mounted){ setPlaylist(d.playlist); setItems(d.items||[]) } })
      .catch(e=>console.error(e))
    return ()=>{ mounted=false }
  },[id])

  function playAll(){
    const list = items.map(it=>({ title: it.title, artist: it.artist_id, url: it.s3_key }))
    playTrackList(list, 0)
  }

  return (
    <Layout>
      <main className="min-h-screen bg-black text-white p-6">
        {!playlist ? <div>Loading...</div> : (
          <div>
            <h1 className="text-3xl font-bold">{playlist.title}</h1>
            <p className="text-gray-300">{playlist.description}</p>
            <div className="mt-4">
              <button onClick={playAll} className="px-4 py-2 bg-gradient-to-r from-[#00D4FF] to-[#7B61FF] text-black rounded">Play</button>
            </div>
            <div className="mt-6 space-y-2">
              {items.map((it, idx)=> (
                <div key={it.id} className="bg-gray-900 p-3 rounded flex justify-between">
                  <div>
                    <div className="font-semibold">{it.title}</div>
                    <div className="text-sm text-gray-400">{it.artist_id}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </Layout>
  )
}
