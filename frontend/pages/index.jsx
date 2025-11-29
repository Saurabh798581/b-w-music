import Head from 'next/head'
import Layout from '../components/Layout'

export default function Home() {
  return (
    <Layout>
      <Head>
        <title>Black & White Music — Home</title>
        <meta name="description" content="Premium music streaming — Black & White Music" />
      </Head>

      <main className="min-h-screen bg-black text-white">
        <section className="max-w-6xl mx-auto p-6">
          <h1 className="text-4xl font-bold">Welcome to Black & White Music</h1>
          <p className="mt-4 text-gray-300">Trending now, new releases, and recommendations curated for you.</p>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-gray-900 rounded-xl p-6">Trending (placeholder)</div>
            <div className="bg-gray-900 rounded-xl p-6">New Releases (placeholder)</div>
            <div className="bg-gray-900 rounded-xl p-6">Recommended (placeholder)</div>
          </div>
        </section>
      </main>
    </Layout>
  )
}
