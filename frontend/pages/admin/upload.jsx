import { useState } from 'react'
import Layout from '../../components/Layout'

export default function AdminUpload(){
  const [file, setFile] = useState(null)
  const [cover, setCover] = useState(null)
  const [title, setTitle] = useState('')
  const [artist, setArtist] = useState('')
  const [status, setStatus] = useState(null)

  async function handleSubmit(e){
    e.preventDefault()
    if(!file) return alert('Select audio file')
    const form = new FormData()
    form.append('audio', file)
    if(cover) form.append('cover', cover)
    form.append('title', title)
    form.append('artist', artist)
    setStatus('Uploading...')
    try{
      // backend upload endpoint to be implemented
      const res = await fetch((process.env.NEXT_PUBLIC_API_URL||'http://localhost:4000') + '/api/admin/upload', { method: 'POST', body: form })
      if(!res.ok) throw new Error('Upload failed')
      setStatus('Uploaded')
    }catch(e){
      console.error(e)
      setStatus('Error')
    }
  }

  return (
    <Layout>
      <main className="min-h-screen bg-black text-white p-6">
        <h1 className="text-2xl font-bold mb-4">Admin — Upload Song</h1>
        <form onSubmit={handleSubmit} className="bg-gray-900 p-6 rounded max-w-xl">
          <label className="block mb-3">
            <div className="text-sm text-gray-300">Audio file</div>
            <input type="file" accept="audio/*" onChange={e=>setFile(e.target.files[0])} />
          </label>
          <label className="block mb-3">
            <div className="text-sm text-gray-300">Cover image</div>
            <input type="file" accept="image/*" onChange={e=>setCover(e.target.files[0])} />
          </label>
          <label className="block mb-3">
            <div className="text-sm text-gray-300">Title</div>
            <input value={title} onChange={e=>setTitle(e.target.value)} className="mt-1 block w-full rounded bg-gray-800 p-2" />
          </label>
          <label className="block mb-3">
            <div className="text-sm text-gray-300">Artist</div>
            <input value={artist} onChange={e=>setArtist(e.target.value)} className="mt-1 block w-full rounded bg-gray-800 p-2" />
          </label>
          <div>
            <button className="px-4 py-2 bg-gradient-to-r from-[#00D4FF] to-[#7B61FF] text-black rounded">Upload</button>
          </div>
          {status && <div className="mt-3 text-sm text-gray-300">{status}</div>}
        </form>
      </main>
    </Layout>
  )
}
